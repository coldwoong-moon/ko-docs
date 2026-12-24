<!-- 원문: https://alembic.sqlalchemy.org/en/latest/offline.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# SQL 스크립트 생성하기(일명 “오프라인 모드”)

Alembic의 주요 기능 중 하나는 마이그레이션을 데이터베이스에 대해 실행하는 대신 SQL 스크립트로 생성하는 것입니다. 이를 *오프라인 모드*라고도 합니다. DDL에 대한 접근이 제한되어 SQL 스크립트를 DBA에게 넘겨야 하는 대규모 조직에서 일할 때 매우 중요한 기능입니다. Alembic에서는 `upgrade`나 `downgrade` 명령에 `--sql` 옵션을 전달하여 쉽게 할 수 있습니다. 예를 들어 리비전 `ae1027a6acf`까지 변경하는 스크립트를 생성할 수 있습니다:

```python
$ alembic upgrade ae1027a6acf --sql
INFO  [alembic.context] Context class PostgresqlContext.
INFO  [alembic.context] Will assume transactional DDL.
BEGIN;

CREATE TABLE alembic_version (
    version_num VARCHAR(32) NOT NULL
);

INFO  [alembic.context] Running upgrade None -> 1975ea83b712
CREATE TABLE account (
    id SERIAL NOT NULL,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(200),
    PRIMARY KEY (id)
);

INFO  [alembic.context] Running upgrade 1975ea83b712 -> ae1027a6acf
ALTER TABLE account ADD COLUMN last_transaction_date TIMESTAMP WITHOUT TIME ZONE;

INSERT INTO alembic_version (version_num) VALUES ('ae1027a6acf');

COMMIT;
```

로깅 설정은 표준 오류로 덤프되었지만 실제 스크립트는 표준 출력으로 덤프되었습니다. 따라서 추가 설정(이 절 뒷부분에서 설명)이 없으면 처음에는 출력 리디렉션을 사용하여 스크립트를 생성하게 됩니다:

```python
$ alembic upgrade ae1027a6acf --sql > migration.sql
```

## 시작 버전 얻기

마이그레이션 스크립트가 base에서 시작했다는 점에 주목하세요. 오프라인 모드를 사용할 때는 이것이 기본 동작입니다. 데이터베이스 연결이 없고 읽을 `alembic_version` 테이블도 없기 때문입니다.

오프라인 모드에서 시작 버전을 제공하는 한 가지 방법은 명령줄에 범위를 지정하는 것입니다. “버전”을 `start:end` 구문으로 지정하면 됩니다:

```python
$ alembic upgrade 1975ea83b712:ae1027a6acf --sql > migration.sql
```

`start:end` 구문은 오프라인 모드에서만 허용됩니다. “온라인” 모드에서는 항상 `alembic_version` 테이블을 사용하여 현재 버전을 얻습니다.

`env.py` 스크립트가 로컬 파일 같은 로컬 환경에서 “마지막” 버전을 가져오게 할 수도 있습니다. 이런 방식은 기본적으로 로컬 파일을 `alembic_version`이 동작하는 것과 같은 방식으로 취급합니다:

```python
if context.is_offline_mode():
    version_file = os.path.join(os.path.dirname(config.config_file_name), "version.txt")
    if os.path.exists(version_file):
        current_version = open(version_file).read()
    else:
        current_version = None
    context.configure(dialect_name=engine.name, starting_rev=current_version)
    context.run_migrations()
    end_version = context.get_revision_argument()
    if end_version and end_version != current_version:
        open(version_file, 'w').write(end_version)
```

## 스크립트 생성을 지원하는 마이그레이션 스크립트 작성하기

SQL 스크립트 생성의 어려운 점은 생성하는 스크립트가 클라이언트/서버 데이터베이스 접근에 전혀 의존할 수 없다는 것입니다. 즉, `SELECT` 문으로 일부 행을 메모리로 가져오는 마이그레이션 스크립트는 `--sql` 모드에서 동작하지 않습니다. 또한 “실시간 실행” 모드와 “오프라인 SQL 생성” 모드 모두에서 동작하도록 특별히 설계된 Alembic 지시자를 사용하는 것도 중요합니다.

## 환경 사용자 지정하기

`--sql` 옵션을 사용한다면 필요에 맞게 `env.py` 파일을 수정하는 것이 좋습니다. 제공되는 `env.py` 스크립트는 `run_migrations_online()`과 `run_migrations_offline()`이라는 두 부분으로 나뉘어 있습니다. 어떤 함수를 실행할지는 스크립트 맨 아래에서 [`EnvironmentContext.is_offline_mode()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.is_offline_mode "alembic.runtime.environment.EnvironmentContext.is_offline_mode")를 읽어 결정하는데, 기본적으로 `--sql` 플래그가 활성화되었는지를 판단합니다.

예를 들어 여러 데이터베이스를 사용하는 설정에서는 각 데이터베이스를 차례로 처리하면서 마이그레이션 출력을 서로 다른 이름의 파일로 지정하고 싶을 수 있습니다. [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure") 함수는 이를 위해 `output_buffer` 매개변수를 받습니다. 아래에서는 `run_migrations_offline()` 함수 안에서 이를 보여 줍니다:

```python
from alembic import context
import myapp
import sys

db_1 = myapp.db_1
db_2 = myapp.db_2

def run_migrations_offline():
    """Run migrations *without* a SQL connection."""

    for name, engine, file_ in [
        ("db1", db_1, "db1.sql"),
        ("db2", db_2, "db2.sql"),
    ]:
        context.configure(
                    url=engine.url,
                    transactional_ddl=False,
                    output_buffer=open(file_, 'w'))
        context.execute("-- running migrations for '%s'" % name)
        context.run_migrations(name=name)
        sys.stderr.write("Wrote file '%s'" % file_)

def run_migrations_online():
    """Run migrations *with* a SQL connection."""

    for name, engine in [
        ("db1", db_1),
        ("db2", db_2),
    ]:
        connection = engine.connect()
        context.configure(connection=connection)
        try:
            context.run_migrations(name=name)
            session.commit()
        except:
            session.rollback()
            raise

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```
