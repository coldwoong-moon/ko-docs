<!-- 원문: https://www.postgresql.org/docs/19/ddl-rowsecurity.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.10. 행 보안 정책 {#DDL-ROWSECURITY}

[GRANT](sql-grant.md)를 통해 사용할 수 있는 SQL 표준 [권한 시스템](ddl-priv.md) 외에도, 테이블에는 일반 쿼리로 반환하거나 데이터 수정 명령으로 삽입, 갱신, 삭제할 수 있는 행을 사용자별로 제한하는 *행 보안 정책*을 둘 수 있습니다. 이 기능을 *행 수준 보안*(Row-Level Security)이라고도 합니다. 기본적으로 테이블에는 정책이 없으므로, 사용자가 SQL 권한 시스템에 따라 테이블에 대한 접근 권한을 가지고 있으면 테이블의 모든 행을 동일하게 쿼리하거나 갱신할 수 있습니다.

([ALTER TABLE ... ENABLE ROW LEVEL SECURITY](sql-altertable.md)로) 테이블에 행 보안을 활성화하면, 행을 선택하거나 수정하기 위한 테이블에 대한 모든 일반 접근은 행 보안 정책이 허용해야 합니다. (하지만 테이블의 소유자는 보통 행 보안 정책의 적용을 받지 않습니다.) 테이블에 정책이 없으면 기본 거부(default-deny) 정책이 사용되어, 어떤 행도 보이지 않고 수정할 수도 없습니다. `TRUNCATE`와 `REFERENCES`처럼 전체 테이블에 적용되는 작업은 행 보안의 적용을 받지 않습니다.

행 보안 정책은 명령별로, 역할별로, 또는 둘 다에 대해 지정할 수 있습니다. 정책이 `ALL` 명령에 적용되도록 지정하거나, `SELECT`, `INSERT`, `UPDATE`, `DELETE`에 적용되도록 지정할 수 있습니다. 주어진 정책에 여러 역할을 할당할 수 있으며, 일반적인 역할 멤버십과 상속 규칙이 적용됩니다.

정책에 따라 어떤 행이 보이거나 수정 가능한지를 지정하려면 불리언 결과를 반환하는 표현식이 필요합니다. 이 표현식은 사용자의 쿼리에서 오는 조건이나 함수보다 먼저 각 행에 대해 평가됩니다. (이 규칙의 유일한 예외는 정보를 누출하지 않는다고 보장되는 `leakproof` 함수입니다. 최적화기는 행 보안 검사보다 먼저 이런 함수를 적용하도록 선택할 수 있습니다.) 표현식이 `true`를 반환하지 않는 행은 처리되지 않습니다. 보이는 행과 수정이 허용되는 행을 독립적으로 제어하기 위해 별도의 표현식을 지정할 수 있습니다. 정책 표현식은 쿼리의 일부로, 쿼리를 실행하는 사용자의 권한으로 실행됩니다. 다만 security-definer 함수를 사용하면 호출하는 사용자가 사용할 수 없는 데이터에 접근할 수 있습니다.

슈퍼유저와 `BYPASSRLS` 속성을 가진 역할은 테이블에 접근할 때 항상 행 보안 시스템을 우회합니다. 테이블 소유자도 보통 행 보안을 우회하지만, [ALTER TABLE ... FORCE ROW LEVEL SECURITY](sql-altertable.md)를 사용하여 행 보안의 적용을 받도록 선택할 수 있습니다.

행 보안을 활성화하거나 비활성화하는 것과 테이블에 정책을 추가하는 것은 항상 테이블 소유자만의 권한입니다.

정책은 [CREATE POLICY](sql-createpolicy.md) 명령으로 생성하고, [ALTER POLICY](sql-alterpolicy.md) 명령으로 변경하고, [DROP POLICY](sql-droppolicy.md) 명령으로 삭제합니다. 주어진 테이블에 대해 행 보안을 활성화하거나 비활성화하려면 [ALTER TABLE](sql-altertable.md) 명령을 사용합니다.

각 정책에는 이름이 있으며, 한 테이블에 여러 정책을 정의할 수 있습니다. 정책은 테이블별로 존재하므로 한 테이블의 각 정책은 이름이 고유해야 합니다. 서로 다른 테이블에는 같은 이름의 정책이 있을 수 있습니다.

주어진 쿼리에 여러 정책이 적용되면, `OR`(기본값인 허용적 정책의 경우)나 `AND`(제한적 정책의 경우)를 사용하여 결합됩니다. `OR` 동작은 주어진 역할이 자신이 속한 모든 역할의 권한을 갖는다는 규칙과 비슷합니다. 허용적 정책과 제한적 정책은 아래에서 자세히 설명합니다.

간단한 예로, 다음은 `managers` 역할의 구성원만 행에 접근할 수 있고 자신의 계정 행에만 접근할 수 있도록 `account` 릴레이션에 정책을 생성하는 방법입니다.

```sql
CREATE TABLE accounts (manager text, company text, contact_email text);

ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY account_managers ON accounts TO managers
    USING (manager = current_user);
```

위의 정책은 `USING` 절과 동일한 `WITH CHECK` 절을 암묵적으로 제공합니다. 따라서 제약은 명령이 선택하는 행에도 적용되고(관리자는 다른 관리자에게 속한 기존 행을 `SELECT`, `UPDATE`, `DELETE`할 수 없습니다), 명령이 수정하는 행에도 적용됩니다(다른 관리자에게 속한 행을 `INSERT`나 `UPDATE`로 만들 수 없습니다).

역할을 지정하지 않거나 특별한 사용자 이름 `PUBLIC`을 사용하면, 정책이 시스템의 모든 사용자에게 적용됩니다. 모든 사용자가 `users` 테이블에서 자신의 행에만 접근할 수 있게 하려면 간단한 정책을 사용할 수 있습니다.

```sql
CREATE POLICY user_policy ON users
    USING (user_name = current_user);
```

이것은 앞의 예제와 비슷하게 작동합니다.

테이블에 추가되는 행에 보이는 행과 다른 정책을 사용하려면 여러 정책을 결합할 수 있습니다. 다음 정책 쌍은 모든 사용자가 `users` 테이블의 모든 행을 볼 수 있지만 자신의 행만 수정할 수 있게 합니다.

```sql
CREATE POLICY user_sel_policy ON users
    FOR SELECT
    USING (true);
CREATE POLICY user_mod_policy ON users
    USING (user_name = current_user);
```

`SELECT` 명령에서는 이 두 정책이 `OR`로 결합되어, 결과적으로 모든 행을 선택할 수 있습니다. 다른 명령 유형에서는 두 번째 정책만 적용되므로 효과는 이전과 같습니다.

행 보안은 `ALTER TABLE` 명령으로 비활성화할 수도 있습니다. 행 보안을 비활성화해도 테이블에 정의된 정책은 제거되지 않고 단순히 무시됩니다. 그러면 표준 SQL 권한 시스템에 따라 테이블의 모든 행을 보고 수정할 수 있습니다.

아래는 이 기능을 운영 환경에서 사용하는 방법을 보여 주는 더 큰 예제입니다. `passwd` 테이블은 Unix 비밀번호 파일을 흉내 냅니다.

```sql
-- Simple passwd-file based example
CREATE TABLE passwd (
  user_name             text UNIQUE NOT NULL,
  pwhash                text,
  uid                   int  PRIMARY KEY,
  gid                   int  NOT NULL,
  real_name             text NOT NULL,
  home_phone            text,
  extra_info            text,
  home_dir              text NOT NULL,
  shell                 text NOT NULL
);

CREATE ROLE admin;  -- Administrator
CREATE ROLE bob;    -- Normal user
CREATE ROLE alice;  -- Normal user

-- Populate the table
INSERT INTO passwd VALUES
  ('admin','xxx',0,0,'Admin','111-222-3333',null,'/root','/bin/dash');
INSERT INTO passwd VALUES
  ('bob','xxx',1,1,'Bob','123-456-7890',null,'/home/bob','/bin/zsh');
INSERT INTO passwd VALUES
  ('alice','xxx',2,1,'Alice','098-765-4321',null,'/home/alice','/bin/zsh');

-- Be sure to enable row-level security on the table
ALTER TABLE passwd ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Administrator can see all rows and add any rows
CREATE POLICY admin_all ON passwd TO admin USING (true) WITH CHECK (true);
-- Normal users can view all rows
CREATE POLICY all_view ON passwd FOR SELECT USING (true);
-- Normal users can update their own records, but
-- limit which shells a normal user is allowed to set
CREATE POLICY user_mod ON passwd FOR UPDATE
  USING (current_user = user_name)
  WITH CHECK (
    current_user = user_name AND
    shell IN ('/bin/bash','/bin/sh','/bin/dash','/bin/zsh','/bin/tcsh')
  );

-- Allow admin all normal rights
GRANT SELECT, INSERT, UPDATE, DELETE ON passwd TO admin;
-- Users only get select access on public columns
GRANT SELECT
  (user_name, uid, gid, real_name, home_phone, extra_info, home_dir, shell)
  ON passwd TO public;
-- Allow users to update certain columns
GRANT UPDATE
  (pwhash, real_name, home_phone, extra_info, shell)
  ON passwd TO public;
```

모든 보안 설정과 마찬가지로, 시스템이 예상대로 동작하는지 테스트하고 확인하는 것이 중요합니다. 다음은 위의 예제를 사용하여 권한 시스템이 제대로 작동함을 보여 줍니다.

```text
-- admin can view all rows and fields
postgres=> SET ROLE admin;
SET
postgres=> TABLE passwd;
 user_name | pwhash | uid | gid | real_name |  home_phone  | extra_info | home_dir    |   shell
-----------+--------+-----+-----+-----------+--------------+------------+-------------+-----------
 admin     | xxx    |   0 |   0 | Admin     | 111-222-3333 |            | /root       | /bin/dash
 bob       | xxx    |   1 |   1 | Bob       | 123-456-7890 |            | /home/bob   | /bin/zsh
 alice     | xxx    |   2 |   1 | Alice     | 098-765-4321 |            | /home/alice | /bin/zsh
(3 rows)

-- Test what Alice is able to do
postgres=> SET ROLE alice;
SET
postgres=> TABLE passwd;
ERROR:  permission denied for table passwd
postgres=> SELECT user_name, real_name, home_phone, extra_info, home_dir, shell FROM passwd;
 user_name | real_name |  home_phone  | extra_info | home_dir    |   shell
-----------+-----------+--------------+------------+-------------+-----------
 admin     | Admin     | 111-222-3333 |            | /root       | /bin/dash
 bob       | Bob       | 123-456-7890 |            | /home/bob   | /bin/zsh
 alice     | Alice     | 098-765-4321 |            | /home/alice | /bin/zsh
(3 rows)

postgres=> UPDATE passwd SET user_name = 'joe';
ERROR:  permission denied for table passwd
-- Alice is allowed to change her own real_name, but no others
postgres=> UPDATE passwd SET real_name = 'Alice Doe';
UPDATE 1
postgres=> UPDATE passwd SET real_name = 'John Doe' WHERE user_name = 'admin';
UPDATE 0
postgres=> UPDATE passwd SET shell = '/bin/xx';
ERROR:  new row violates WITH CHECK OPTION for "passwd"
postgres=> DELETE FROM passwd;
ERROR:  permission denied for table passwd
postgres=> INSERT INTO passwd (user_name) VALUES ('xxx');
ERROR:  permission denied for table passwd
-- Alice can change her own password; RLS silently prevents updating other rows
postgres=> UPDATE passwd SET pwhash = 'abc';
UPDATE 1
```

지금까지 만든 정책은 모두 허용적 정책입니다. 즉 여러 정책이 적용될 때 "OR" 불리언 연산자로 결합됩니다. 허용적 정책도 의도한 경우에만 행에 대한 접근을 허용하도록 만들 수 있지만, 허용적 정책을 제한적 정책(레코드가 통과해야 하며 "AND" 불리언 연산자로 결합되는 정책)과 결합하는 것이 더 간단할 수 있습니다. 위 예제를 바탕으로, 관리자가 `passwd` 테이블의 레코드에 접근하려면 로컬 Unix 소켓을 통해 접속하도록 요구하는 제한적 정책을 추가합니다.

```sql
CREATE POLICY admin_local_only ON passwd AS RESTRICTIVE TO admin
    USING (pg_catalog.inet_client_addr() IS NULL);
```

그러면 제한적 정책 때문에, 네트워크를 통해 접속하는 관리자에게는 어떤 레코드도 보이지 않는 것을 확인할 수 있습니다.

```text
=> SELECT current_user;
 current_user
--------------
 admin
(1 row)

=> SELECT inet_client_addr();
 inet_client_addr
------------------
 127.0.0.1
(1 row)

=> TABLE passwd;
 user_name | pwhash | uid | gid | real_name | home_phone | extra_info | home_dir | shell
-----------+--------+-----+-----+-----------+------------+------------+----------+-------
(0 rows)

=> UPDATE passwd SET pwhash = NULL;
UPDATE 0
```

고유 제약 조건이나 기본 키 제약 조건, 외래 키 참조와 같은 참조 무결성 검사는 데이터 무결성이 유지되도록 항상 행 보안을 우회합니다. 스키마와 행 수준 정책을 개발할 때는 이런 참조 무결성 검사를 통해 "은닉 채널"로 정보가 누출되지 않도록 주의해야 합니다.

어떤 상황에서는 행 보안이 적용되지 않는다고 확신하는 것이 중요합니다. 예를 들어 백업할 때 행 보안 때문에 일부 행이 조용히 백업에서 누락된다면 재앙이 될 수 있습니다. 이런 상황에서는 [row_security](runtime-config-client.md#GUC-ROW-SECURITY) 구성 매개변수를 `off`로 설정할 수 있습니다. 이 설정 자체가 행 보안을 우회하는 것은 아닙니다. 어떤 쿼리의 결과가 정책에 의해 필터링되려고 하면 오류를 발생시킵니다. 그러면 오류의 원인을 조사하여 고칠 수 있습니다.

위의 예제에서 정책 표현식은 접근하거나 갱신할 행의 현재 값만 고려합니다. 이것이 가장 간단하고 성능이 좋은 경우입니다. 가능하면 행 보안 애플리케이션이 이런 방식으로 작동하도록 설계하는 것이 가장 좋습니다. 정책을 결정하기 위해 다른 행이나 다른 테이블을 참조해야 한다면, 정책 표현식에서 하위 `SELECT`나 `SELECT`가 들어 있는 함수를 사용하여 처리할 수 있습니다. 하지만 이런 접근은 주의하지 않으면 정보 누출을 허용할 수 있는 경쟁 조건을 만들 수 있다는 점을 알아 두세요. 예를 들어 다음 테이블 설계를 생각해 보겠습니다.

```sql
-- definition of privilege groups
CREATE TABLE groups (group_id int PRIMARY KEY,
                     group_name text NOT NULL);

INSERT INTO groups VALUES
  (1, 'low'),
  (2, 'medium'),
  (5, 'high');

GRANT ALL ON groups TO alice;  -- alice is the administrator
GRANT SELECT ON groups TO public;

-- definition of users' privilege levels
CREATE TABLE users (user_name text PRIMARY KEY,
                    group_id int NOT NULL REFERENCES groups);

INSERT INTO users VALUES
  ('alice', 5),
  ('bob', 2),
  ('mallory', 2);

GRANT ALL ON users TO alice;
GRANT SELECT ON users TO public;

-- table holding the information to be protected
CREATE TABLE information (info text,
                          group_id int NOT NULL REFERENCES groups);

INSERT INTO information VALUES
  ('barely secret', 1),
  ('slightly secret', 2),
  ('very secret', 5);

ALTER TABLE information ENABLE ROW LEVEL SECURITY;

-- a row should be visible to/updatable by users whose security group_id is
-- greater than or equal to the row's group_id
CREATE POLICY fp_s ON information FOR SELECT
  USING (group_id <= (SELECT group_id FROM users WHERE user_name = current_user));
CREATE POLICY fp_u ON information FOR UPDATE
  USING (group_id <= (SELECT group_id FROM users WHERE user_name = current_user));

-- we rely only on RLS to protect the information table
GRANT ALL ON information TO public;
```

이제 `alice`가 "slightly secret" 정보를 변경하려고 하는데, 그 행의 새 내용을 `mallory`가 보게 해서는 안 된다고 판단하여 다음과 같이 한다고 가정해 보겠습니다.

```sql
BEGIN;
UPDATE users SET group_id = 1 WHERE user_name = 'mallory';
UPDATE information SET info = 'secret from mallory' WHERE group_id = 2;
COMMIT;
```

이것은 안전해 보입니다. `mallory`가 "secret from mallory" 문자열을 볼 수 있는 틈은 없는 것 같습니다. 하지만 여기에는 경쟁 조건이 있습니다. `mallory`가 동시에 예를 들어 다음을 실행하고,

```sql
SELECT * FROM information WHERE group_id = 2 FOR UPDATE;
```

그 트랜잭션이 `READ COMMITTED` 모드라면 `mallory`가 "secret from mallory"를 볼 수 있습니다. 이는 `mallory`의 트랜잭션이 `alice`의 트랜잭션 직후에 `information` 행에 도달하는 경우에 발생합니다. 이 트랜잭션은 `alice`의 트랜잭션이 커밋되기를 기다리며 블록된 다음, `FOR UPDATE` 절 덕분에 갱신된 행 내용을 가져옵니다. 하지만 `users`에 대한 암시적 `SELECT`에서는 갱신된 행을 가져오지 *않습니다*. 그 하위 `SELECT`에는 `FOR UPDATE`가 없었기 때문입니다. 대신 `users` 행은 쿼리를 시작할 때 만든 스냅숏으로 읽습니다. 따라서 정책 표현식은 `mallory`의 권한 수준에 대한 이전 값을 검사하여 갱신된 행을 볼 수 있게 허용합니다.

이 문제를 피하는 방법은 여러 가지입니다. 간단한 답 하나는 행 보안 정책의 하위 `SELECT`에 `SELECT ... FOR SHARE`를 사용하는 것입니다. 하지만 그러려면 영향을 받는 사용자에게 참조되는 테이블(여기에서는 `users`)에 대한 `UPDATE` 권한을 부여해야 하므로 바람직하지 않을 수 있습니다. (하지만 그들이 실제로 그 권한을 행사하지 못하도록 다른 행 보안 정책을 적용하거나, 하위 `SELECT`를 security definer 함수에 넣을 수 있습니다.) 또한 참조되는 테이블에 행 공유 잠금을 동시에 많이 사용하면, 특히 테이블이 자주 갱신되는 경우 성능 문제가 생길 수 있습니다. 참조되는 테이블이 드물게 갱신되는 경우 실용적인 또 다른 해결책은 갱신할 때 참조되는 테이블에 `ACCESS EXCLUSIVE` 잠금을 획득하여, 동시 트랜잭션이 이전 행 값을 검사하지 못하게 하는 것입니다. 또는 참조되는 테이블의 갱신을 커밋한 뒤, 새로운 보안 상황에 의존하는 변경을 하기 전에 모든 동시 트랜잭션이 끝나기를 기다릴 수도 있습니다.

추가 세부 사항은 [CREATE POLICY](sql-createpolicy.md)와 [ALTER TABLE](sql-altertable.md)을 참고하세요.
