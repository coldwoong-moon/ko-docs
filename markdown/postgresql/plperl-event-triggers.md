<!-- 원문: https://www.postgresql.org/docs/19/plperl-event-triggers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.7. PL/Perl 이벤트 트리거 {#PLPERL-EVENT-TRIGGERS}

PL/Perl을 사용하여 이벤트 트리거 함수를 작성할 수 있습니다. 이벤트 트리거 함수에서 해시 참조 `$_TD`에는 현재 트리거 이벤트에 관한 정보가 들어 있습니다. `$_TD`는 전역 변수이며, 트리거를 호출할 때마다 별도의 지역 값을 갖습니다. `$_TD` 해시 참조의 필드는 다음과 같습니다.

`$_TD->{event}`
:   트리거를 발생시킨 이벤트의 이름입니다.

`$_TD->{tag}`
:   트리거를 발생시킨 명령 태그입니다.

트리거 함수의 반환 값은 무시됩니다.

다음은 위의 내용 중 일부를 보여 주는 이벤트 트리거 함수의 예입니다.

```sql
CREATE OR REPLACE FUNCTION perlsnitch() RETURNS event_trigger AS $$
  elog(NOTICE, "perlsnitch: " . $_TD->{event} . " " . $_TD->{tag} . " ");
$$ LANGUAGE plperl;

CREATE EVENT TRIGGER perl_a_snitch
    ON ddl_command_start
    EXECUTE FUNCTION perlsnitch();
```
