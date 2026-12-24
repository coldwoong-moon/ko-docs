<!-- 원문: https://www.postgresql.org/docs/19/plperl-triggers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.6. PL/Perl 트리거 {#PLPERL-TRIGGERS}

PL/Perl을 사용하여 트리거 함수를 작성할 수 있습니다. 트리거 함수에서 해시 참조 `$_TD`에는 현재 트리거 이벤트에 관한 정보가 들어 있습니다. `$_TD`는 전역 변수이며, 트리거를 호출할 때마다 별도의 지역 값을 갖습니다. `$_TD` 해시 참조의 필드는 다음과 같습니다.

`$_TD->{new}{foo}`
:   `foo` 열의 `NEW` 값

`$_TD->{old}{foo}`
:   `foo` 열의 `OLD` 값

`$_TD->{name}`
:   호출되는 트리거의 이름

`$_TD->{event}`
:   트리거 이벤트: `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE` 또는 `UNKNOWN`

`$_TD->{when}`
:   트리거가 호출된 시점: `BEFORE`, `AFTER`, `INSTEAD OF` 또는 `UNKNOWN`

`$_TD->{level}`
:   트리거 수준: `ROW`, `STATEMENT` 또는 `UNKNOWN`

`$_TD->{relid}`
:   트리거가 발생한 테이블의 OID

`$_TD->{table_name}`
:   트리거가 발생한 테이블의 이름

`$_TD->{relname}`
:   트리거가 발생한 테이블의 이름입니다. 이 필드는 사용 중단되었으며 앞으로의 릴리스에서 제거될 수 있습니다. 대신 $\_TD->{table_name}을 사용하세요.

`$_TD->{table_schema}`
:   트리거가 발생한 테이블이 있는 스키마의 이름

`$_TD->{argc}`
:   트리거 함수의 인수 개수

`@{$_TD->{args}}`
:   트리거 함수의 인수입니다. `$_TD->{argc}`가 0이면 존재하지 않습니다.

행 수준 트리거는 다음 중 하나를 반환할 수 있습니다.

`return;`
:   작업을 실행합니다

`"SKIP"`
:   작업을 실행하지 않습니다

`"MODIFY"`
:   트리거 함수가 `NEW` 행을 수정했음을 나타냅니다

다음은 위의 내용 중 일부를 보여 주는 트리거 함수의 예입니다.

```sql
CREATE TABLE test (
    i int,
    v varchar
);

CREATE OR REPLACE FUNCTION valid_id() RETURNS trigger AS $$
    if (($_TD->{new}{i} >= 100) || ($_TD->{new}{i} <= 0)) {
        return "SKIP";    # skip INSERT/UPDATE command
    } elsif ($_TD->{new}{v} ne "immortal") {
        $_TD->{new}{v} .= "(modified by trigger)";
        return "MODIFY";  # modify row and execute INSERT/UPDATE command
    } else {
        return;           # execute INSERT/UPDATE command
    }
$$ LANGUAGE plperl;

CREATE TRIGGER test_valid_id_trig
    BEFORE INSERT OR UPDATE ON test
    FOR EACH ROW EXECUTE FUNCTION valid_id();
```
