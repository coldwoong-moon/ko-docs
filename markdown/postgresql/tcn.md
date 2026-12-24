<!-- 원문: https://www.postgresql.org/docs/19/tcn.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.46. tcn: 테이블 내용의 변경을 수신자에게 알리는 트리거 함수 {#TCN}

`tcn` 모듈은 자신이 연결된 모든 테이블의 변경 사항을 리스너에 알리는 트리거 함수를 제공합니다. 이 함수는 `FOR EACH ROW`인 `AFTER` 트리거로 사용해야 합니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

`CREATE TRIGGER` 문에서 이 함수에 제공할 수 있는 매개변수는 하나뿐이며, 이는 선택 사항입니다. 제공하면 알림의 채널 이름으로 사용됩니다. 생략하면 `tcn`이 채널 이름으로 사용됩니다.

알림의 페이로드는 테이블 이름, 수행된 작업의 유형을 나타내는 문자, 기본 키 열의 열 이름/값 쌍으로 구성됩니다. 각 부분은 쉼표로 다음 부분과 구분됩니다. 정규 표현식을 사용하여 쉽게 구문 분석할 수 있도록, 테이블 이름과 열 이름은 항상 큰따옴표로 묶고 데이터 값은 항상 작은따옴표로 묶습니다. 안에 들어 있는 따옴표는 두 번 씁니다.

확장을 사용하는 간단한 예제는 다음과 같습니다.

```text
test=# CREATE TABLE tcndata
test-#   (
test(#     a int NOT NULL,
test(#     b date NOT NULL,
test(#     c text,
test(#     PRIMARY KEY (a, b)
test(#   );
CREATE TABLE
test=# CREATE TRIGGER tcndata_tcn_trigger
test-#   AFTER INSERT OR UPDATE OR DELETE ON tcndata
test-#   FOR EACH ROW EXECUTE FUNCTION triggered_change_notification();
CREATE TRIGGER
test=# LISTEN tcn;
LISTEN
test=# INSERT INTO tcndata VALUES (1, date '2012-12-22', 'one'),
test-#                            (1, date '2012-12-23', 'another'),
test-#                            (2, date '2012-12-23', 'two');
INSERT 0 3
Asynchronous notification "tcn" with payload ""tcndata",I,"a"='1',"b"='2012-12-22'" received from server process with PID 22770.
Asynchronous notification "tcn" with payload ""tcndata",I,"a"='1',"b"='2012-12-23'" received from server process with PID 22770.
Asynchronous notification "tcn" with payload ""tcndata",I,"a"='2',"b"='2012-12-23'" received from server process with PID 22770.
test=# UPDATE tcndata SET c = 'uno' WHERE a = 1;
UPDATE 2
Asynchronous notification "tcn" with payload ""tcndata",U,"a"='1',"b"='2012-12-22'" received from server process with PID 22770.
Asynchronous notification "tcn" with payload ""tcndata",U,"a"='1',"b"='2012-12-23'" received from server process with PID 22770.
test=# DELETE FROM tcndata WHERE a = 1 AND b = date '2012-12-22';
DELETE 1
Asynchronous notification "tcn" with payload ""tcndata",D,"a"='1',"b"='2012-12-22'" received from server process with PID 22770.
```
