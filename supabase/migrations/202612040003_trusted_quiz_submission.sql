-- Trusted grading: server-only transactional submission, idempotency, rate limit and progress update.
begin;

alter table public.section_quiz_attempts
  add column if not exists submission_key uuid,
  add column if not exists submission_payload_hash text;

update public.section_quiz_attempts
set submission_key = coalesce(submission_key, gen_random_uuid()),
    submission_payload_hash = coalesce(submission_payload_hash, encode(digest(answers::text, 'sha256'),'hex'))
where submission_key is null or submission_payload_hash is null;

alter table public.section_quiz_attempts
  alter column submission_key set not null,
  alter column submission_payload_hash set not null;

create unique index if not exists section_quiz_attempts_user_submission_key
  on public.section_quiz_attempts(user_id, submission_key);

create or replace function public.submit_section_quiz_trusted(
  p_user_id uuid,
  p_section_id uuid,
  p_submission_key uuid,
  p_answers jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_hash text;
  v_existing public.section_quiz_attempts%rowtype;
  v_question_id uuid;
  v_selected jsonb;
  v_question public.quiz_questions%rowtype;
  v_key jsonb;
  v_correct_ids text[];
  v_selected_ids text[];
  v_valid_ids text[];
  v_correct integer := 0;
  v_total integer;
  v_score numeric(5,2);
  v_passed boolean;
  v_attempt_id uuid;
begin
  if p_user_id is null or p_section_id is null or p_submission_key is null
     or p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    raise exception 'invalid_submission' using errcode='22023';
  end if;

  v_total := (select count(*) from jsonb_object_keys(p_answers));
  if v_total < 3 or v_total > 5 then
    raise exception 'question_count_must_be_3_to_5' using errcode='22023';
  end if;

  v_hash := encode(digest(p_section_id::text || ':' || p_answers::text, 'sha256'),'hex');

  -- Serialize submissions per learner so idempotency and the rolling rate limit
  -- remain correct under concurrent requests.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select * into v_existing
  from public.section_quiz_attempts
  where user_id=p_user_id and submission_key=p_submission_key;
  if found then
    if v_existing.submission_payload_hash <> v_hash then
      raise exception 'idempotency_key_reused_with_different_payload' using errcode='22023';
    end if;
    return jsonb_build_object('attempt_id',v_existing.id,'score_percent',v_existing.score_percent,
      'passed',v_existing.passed,'total_questions',v_existing.total_questions,
      'correct_count',v_existing.correct_count,'idempotent_replay',true);
  end if;

  if (select count(*) from public.section_quiz_attempts
      where user_id=p_user_id and submitted_at > now()-interval '10 minutes') >= 8 then
    raise exception 'submission_rate_limit_exceeded' using errcode='42900';
  end if;

  if not exists(select 1 from public.framework_sections
      where id=p_section_id and published) then
    raise exception 'section_not_available' using errcode='22023';
  end if;

  for v_question_id, v_selected in
    select key::uuid, value from jsonb_each(p_answers)
  loop
    select * into v_question from public.quiz_questions
      where id=v_question_id and section_id=p_section_id and active;
    if not found then raise exception 'question_not_available' using errcode='22023'; end if;

    select correct_choice_ids into v_key from public.quiz_answer_keys where question_id=v_question_id;
    if v_key is null or jsonb_typeof(v_key) <> 'array' then
      raise exception 'answer_key_invalid' using errcode='22023';
    end if;

    select array_agg(x order by x) into v_correct_ids
    from (select distinct coalesce(value->>'id',value->>'choice_id',value #>> '{}') as x
          from jsonb_array_elements(v_key)) t;
    if coalesce(array_length(v_correct_ids,1),0)=0 then
      raise exception 'answer_key_empty_or_invalid' using errcode='22023';
    end if;

    if jsonb_typeof(v_selected)='array' then
      select array_agg(x order by x) into v_selected_ids
      from (select distinct value #>> '{}' as x from jsonb_array_elements(v_selected)) t;
    elsif jsonb_typeof(v_selected)='string' then
      v_selected_ids := array[v_selected #>> '{}'];
    else
      raise exception 'answer_value_must_be_choice_id_or_array' using errcode='22023';
    end if;

    if coalesce(array_length(v_selected_ids,1),0)=0 then
      raise exception 'empty_answer' using errcode='22023';
    end if;

    if jsonb_typeof(v_question.choices) <> 'array' then
      raise exception 'question_choices_invalid' using errcode='22023';
    end if;
    select array_agg(distinct coalesce(c->>'id',c->>'choice_id',c #>> '{}') order by coalesce(c->>'id',c->>'choice_id',c #>> '{}'))
      into v_valid_ids from jsonb_array_elements(v_question.choices) c;

    if v_valid_ids is null or not (v_selected_ids <@ v_valid_ids) then
      raise exception 'choice_not_in_question' using errcode='22023';
    end if;

    if v_selected_ids = v_correct_ids then v_correct := v_correct + 1; end if;
  end loop;

  v_score := round((v_correct::numeric*100)/v_total,2);
  v_passed := v_score > 70;

  insert into public.section_quiz_attempts
    (user_id,section_id,question_ids,answers,correct_count,total_questions,score_percent,passed,submission_key,submission_payload_hash)
  values
    (p_user_id,p_section_id,(select array_agg(question_id_text::uuid) from jsonb_object_keys(p_answers) as q(question_id_text)),
     p_answers,v_correct,v_total,v_score,v_passed,p_submission_key,v_hash)
  returning id into v_attempt_id;

  if v_passed then
    insert into public.user_section_progress(user_id,section_id,section_completed,updated_at)
    values(p_user_id,p_section_id,true,now())
    on conflict(user_id,section_id) do update
      set section_completed=true,updated_at=now();
  end if;

  return jsonb_build_object('attempt_id',v_attempt_id,'score_percent',v_score,'passed',v_passed,
    'total_questions',v_total,'correct_count',v_correct,'idempotent_replay',false);
end;
$$;

revoke all on function public.submit_section_quiz_trusted(uuid,uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.submit_section_quiz_trusted(uuid,uuid,uuid,jsonb) to service_role;

commit;
