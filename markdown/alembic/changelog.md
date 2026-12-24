<!-- 원문: https://alembic.sqlalchemy.org/en/latest/changelog.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 변경 이력

## 1.20.1

릴리스: October 21, 2026

### bug

- **[bug] [autogenerate]**

  테이블이나 열의 주석이 빈 문자열로 설정된 경우 자동 생성이 실행될 때마다 주석 변경을 감지하던 문제를 수정했습니다. PostgreSQL, MySQL, MariaDB, Oracle을 비롯한 대부분의 백엔드는 빈 문자열 주석을 주석이 없는 상태와 구별하여 저장하지 않으므로, 이제 자동 생성은 주석을 비교할 때 빈 문자열 주석을 `None`과 동일하게 취급합니다. 또한 이전에는 생략되던 빈 문자열 주석이 이제 `op.create_table()`과 `op.add_column()` 지시문에 렌더링됩니다. vineoy님이 풀 리퀘스트를 제공했습니다.

  참고: [#1085](https://github.com/sqlalchemy/alembic/issues/1085)
- **[bug] [autogenerate] [postgresql]**

  자동 생성된 마이그레이션 스크립트에서 PostgreSQL [`DOMAIN`](https://docs.sqlalchemy.org/en/21/dialects/postgresql/#sqlalchemy.dialects.postgresql.DOMAIN "(SQLAlchemy v2.1에서)") 타입의 렌더링을 수정했습니다. 이전에는 이 타입이 `repr()`을 사용하여 렌더링되었기 때문에 `check`, `not_null`, `default`, `collation`, `constraint_name`, `schema`, `create_type` 인수가 생략되고 기반 데이터 타입에 방언 접두사가 적용되지 않았습니다. 이제 전체 인수가 렌더링되며 기반 데이터 타입은 표준 타입 렌더링 로직을 사용하여 렌더링됩니다. Sebastian Cao님이 풀 리퀘스트를 제공했습니다.

  참고: [#1360](https://github.com/sqlalchemy/alembic/issues/1360)
- **[bug] [autogenerate] [postgresql]**

  리플렉션된 SQL 표현식에 `::regconfig`나 `::text`와 같은 타입 캐스트 지정자가 포함된 PostgreSQL `Computed` 열을 비교할 때 자동 생성 중에 “Computed default cannot be modified” 경고가 잘못 발생하던 문제를 수정했습니다. 이 지정자는 PostgreSQL이 표현식을 저장할 때 추가하는 것입니다. 이제 비교 전에 이러한 캐스트 지정자를 제거하므로, 그 외에는 동등한 표현식이 더 이상 경고를 유발하지 않습니다. Sebastian Cao님이 풀 리퀘스트를 제공했습니다.

  참고: [#1462](https://github.com/sqlalchemy/alembic/issues/1462)
- **[bug] [autogenerate] [postgresql]**

  표현식에 길이나 정밀도가 있는 타입으로의 캐스트, 중첩된 캐스트, `DESC` 수정자가 뒤따르는 캐스트와 같은 타입 캐스트가 포함된 경우, 변경되지 않은 PostgreSQL 표현식 기반 인덱스를 자동 생성이 수정된 것으로 감지하던 문제를 수정했습니다.
- **[bug] [postgresql]**

  PostgreSQL identity 열에 대한 [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column")에서 `existing_server_default`를 생략하면, 기존 서버 기본값이 없는 경우에도 절이 전혀 없는 불완전하고 유효하지 않은 `ALTER TABLE ... ALTER COLUMN` 문을 렌더링하던 버그를 수정했습니다. Riti Grover님이 풀 리퀘스트를 제공했습니다.

  참고: [#1504](https://github.com/sqlalchemy/alembic/issues/1504)
- **[bug] [environment]**

  `alembic.plugins` 엔트리포인트를 사용해 배포되고 [플러그인](api/plugins.md#alembic-plugins-toplevel)에 문서화된 대로 플러그인 모듈을 참조하도록 구성된 서드파티 플러그인이, 로드된 모듈이 직접 설정되지 않고 잘못 순회되는 바람에 `import alembic`을 `TypeError`로 실패하게 하던 문제를 수정했습니다. 이전에 의도치 않게 동작하던 형식인, 모듈의 컬렉션을 참조하는 엔트리포인트는 계속 허용되지만 이제 사용 중단 경고를 발생시킵니다.

  참고: [#1873](https://github.com/sqlalchemy/alembic/issues/1873)
- **[bug] [autogenerate]**

  `ForeignKeyConstraint`, `ForeignKey`, `CheckConstraint`에 지정한 `postgresql_not_valid`와 같은 방언별 키워드 인수가, 자동 생성된 [`Operations.create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table") 지시문에 속한 제약 조건이나 자동 생성된 [`Operations.create_check_constraint()`](ops.md#alembic.operations.Operations.create_check_constraint "alembic.operations.Operations.create_check_constraint") 지시문에서 렌더링되지 않던 문제를 수정했습니다. [`Operations.create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table")의 경우에는 추가로 SQLAlchemy 2.0.55 / 2.1.5 이상이 필요하며, 이 버전들에는 `Table`이 복사될 때 이러한 인수가 유실되던 SQLAlchemy 이슈 #13677의 수정이 포함되어 있습니다.

  참고: [#1876](https://github.com/sqlalchemy/alembic/issues/1876)
- **[bug] [autogenerate]**

  SQLAlchemy 2.1을 사용할 때, `create_constraint=True`가 지정된 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)")이나 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")과 같은 타입이 생성한 CHECK 제약 조건을 자동 생성이 `op.create_table()` 안에 명시적인 `sa.CheckConstraint()` 항목으로 렌더링하던 문제를 수정했습니다. 타입 자체가 이미 그 제약 조건을 만들어 내므로, 이로 인해 마이그레이션 실행 시 중복 제약 조건 오류가 발생했습니다.

  참고: [#1884](https://github.com/sqlalchemy/alembic/issues/1884)
- **[bug] [operations]**

  `CreateTableOp.from_table()`을 사용하여 기존 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")로부터 만든 [`CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp")를 직접 호출하면, `create_constraint=True`가 지정된 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)")이나 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")과 같은 타입이 생성한 CHECK 제약 조건을 결과 CREATE TABLE 문에 두 번 내보내던 문제를 수정했습니다.

## 1.20.0

릴리스: September 11, 2026

### usecase

- **[usecase] [batch]**

  리플렉션된 테이블의 이름 없는 CHECK 제약 조건이 배치 “recreate” 작업에서 누락되는 경우에 대한 경고를 추가했습니다. 이름 없는 CHECK 제약 조건은 삭제되거나 변경되는 열을 참조할 수 있으므로 배치 재생성에서 안정적으로 이어받을 수 없습니다. 이전에는 이러한 누락이 아무 알림 없이 이루어졌습니다. [`Operations.batch_alter_table.table_args`](ops.md#alembic.operations.Operations.batch_alter_table.params.table_args "alembic.operations.Operations.batch_alter_table")에 [`CheckConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.CheckConstraint "(SQLAlchemy v2.1에서)")가 하나라도 있으면 이 경우를 이미 처리한 것으로 간주하며 경고를 발생시키지 않습니다.

  참고: [#1846](https://github.com/sqlalchemy/alembic/issues/1846)
- **[usecase] [autogenerate]**

  이제 자동 생성은 제약 조건 이름이 `None`인 [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") 지시문을 렌더링할 때 그 위에 경고 주석을 렌더링합니다. 이는 모델에 이름이 없는 제약 조건을 삭제할 때 생기는 경우로, 이름 없는 제약 조건을 추가하는 마이그레이션의 `downgrade()` 함수 안에서 가장 흔히 나타납니다. 마이그레이션 스크립트가 생성될 때 콘솔에도 경고가 출력됩니다. 이 지시문이 “DROP CONSTRAINT” 명령을 내보내려면 None이 아닌 이름이 필요합니다.

  참고: [#916](https://github.com/sqlalchemy/alembic/issues/916)

### bug

- **[bug] [batch]**

  배치 모드에서 `create_constraint`가 `True`로 설정된 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")이나 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)")처럼 자체 CHECK 제약 조건을 생성하는 타입의 열을 추가하면, 테이블이 재생성될 때 제약 조건을 사용 중인 명명 규칙이 생성한 이름으로 한 번, 타입에 지정된 이름으로 한 번, 모두 두 번 내보내던 버그를 수정했습니다. 이제 제약 조건은 배치 모드 밖에서 사용되는 것과 같은 이름으로 한 번만 내보내집니다.

  참고: [#1768](https://github.com/sqlalchemy/alembic/issues/1768)
- **[bug] [batch]**

  배치 모드에서 [`Boolean`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Boolean "(SQLAlchemy v2.1에서)")이나 [`Enum`](https://docs.sqlalchemy.org/en/21/core/type_basics/#sqlalchemy.types.Enum "(SQLAlchemy v2.1에서)")과 같은 타입이 생성한 CHECK 제약 조건이, 테이블이 재생성될 때 재생성 작업에 사용되는 임시 테이블을 대상으로 다시 생성되면서 사용 중인 명명 규칙으로 정해진 이름을 잃던 버그를 수정했습니다. 이제 명명 규칙은 교체되는 테이블의 이름을 기준으로 해석됩니다.

  이 변경의 일부로, CHECK 제약 조건을 생성하지만 자체 이름이 없는 타입을 `%(constraint_name)s` 토큰이 포함된 명명 규칙과 함께 사용하면, 규칙에 끼워 넣을 이름이 없으므로 이제 경고를 발생시킵니다. 제약 조건은 계속해서 이름 없이 내보내집니다. [CHECK 제약 조건 포함하기](batch.md#batch-check-constraints)에 설명된 대로, 배치 모드에 온전히 참여하려면 이러한 데이터 타입에 이름을 지정해야 합니다.

  참고: [#1844](https://github.com/sqlalchemy/alembic/issues/1844)
- **[bug] [batch]**

  배치 모드에서 규칙에 `%(constraint_name)s` 토큰이 포함된 경우, [`Operations.batch_alter_table.naming_convention`](ops.md#alembic.operations.Operations.batch_alter_table.params.naming_convention "alembic.operations.Operations.batch_alter_table") 매개변수가 리플렉션 시 이미 이름이 있던 제약 조건의 이름을 다시 생성하여 규칙 자체의 접두사가 두 번 포함된 이름이 만들어지던 버그를 수정했습니다. 이제 규칙은 이름 없이 리플렉션된 제약 조건에만 적용되며, 이것이 이 매개변수가 문서화된 용도입니다.

  참고: [#1845](https://github.com/sqlalchemy/alembic/issues/1845)
- **[bug] [mysql]**

  [`EnvironmentContext.configure.compare_server_default`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.compare_server_default "alembic.runtime.environment.EnvironmentContext.configure")를 사용한 자동 생성이 MySQL의 `Float`, `Numeric` 및 기타 십진 열에 대해 서버 기본값 변경을 계속해서 보고하던 버그를 수정했습니다. MySQL은 이러한 열의 리터럴 서버 기본값을 `'1'`과 같이 따옴표로 묶은 형식으로 보고하거나, 값에 소수부가 있으면 `(2.5)`와 같이 괄호로 묶은 표현식으로 보고합니다. `Integer` 계열이 아닌 열에서는 두 형식 모두 처리되지 않아, `sqlalchemy.Float` 열의 `server_default="1"`과 같은 기본값이 리플렉션된 값과 결코 같다고 비교되지 않았습니다.

  참고: [#1866](https://github.com/sqlalchemy/alembic/issues/1866)
- **[bug] [mysql]**

  [`EnvironmentContext.configure.compare_server_default`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.compare_server_default "alembic.runtime.environment.EnvironmentContext.configure")를 사용한 자동 생성이 `(rand())`와 같은 표현식 서버 기본값에 대해 서버 기본값 변경을 계속해서 보고하던 버그를 수정했습니다. MySQL은 이러한 기본값을 바깥쪽 괄호를 포함하여 보고하는 반면 MariaDB는 괄호 없이 보고하므로, 이제 비교할 때 괄호를 무시합니다.

  참고: [#1866](https://github.com/sqlalchemy/alembic/issues/1866)

### misc

- **[change] [general]**

  Alembic 1.20.0부터 SQLAlchemy 1.4에 대한 지원이 중단되며, 이제 SQLAlchemy 2.0.0이 필요한 최소 버전입니다. SQLAlchemy 1.4는 Python 3.13 이상을 지원하지 않으며, Alembic 전반에서 1.4 때문에 필요했던 버전별 조건부 코드 경로는 SQLAlchemy 2.0 API로 대체되어 제거되었습니다.

  참고: [#1851](https://github.com/sqlalchemy/alembic/issues/1851)

## 1.19.2

릴리스: September 4, 2026

### changed

- **[changed] [autogenerate]**

  [#508](https://github.com/sqlalchemy/alembic/issues/508)을 위해 1.19.0에서 추가된, 이름 기준 CHECK 제약 조건 감지용 자동 생성 플러그인은 더 이상 기본으로 활성화되지 않습니다. 이 플러그인은 `alembic.autogenerate.checkconstraint_byname`에서 `alembic.ext.checkconstraint_byname`으로 이름이 변경되었으며, 기본 플러그인 지정으로 유지되는 `"alembic.autogenerate.*"` 와일드카드와 더 이상 일치하지 않습니다. 이전 이름도 플러그인 목록에 명시적으로 넣으면 플러그인을 활성화할 때와 `"~"` 제외 안에서 사용할 때 모두 계속 동작하므로, 1.19.0이나 1.19.1에 맞춰 작성된 `env.py`는 변경할 필요가 없습니다.

  이제 이 플러그인은 클라이언트 측 명명 규칙을 사용하여 모든 제약 조건의 이름 지정을 보장하는 스키마에만 권장되며, 그렇지 않으면 거짓 양성의 위험이 계속 존재합니다. 이 플러그인을 사용할 때 유의할 사항에 대한 배경은 [CHECK 제약 조건 감지하기](autogenerate.md#autogenerate-check-constraints)를 참고하세요.

  이 변경의 일부로, `create_constraint` 매개변수가 True로 설정된 `Boolean` 및 `Enum` 데이터 타입에 대해 생성된 제약 조건을 포함하는 “타입에 바인딩된” CHECK 제약 조건이 더 이상 메타데이터 쪽에서 무시되지 않으므로, 이러한 제약 조건에 대해서도 일반적인 이름 기반 일치가 이루어질 수 있습니다.

  참고: [#1859](https://github.com/sqlalchemy/alembic/issues/1859)

### usecase

- **[usecase] [autogenerate] [batch]**

  이제 [`ForeignKey`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKey "(SQLAlchemy v2.1에서)")의 대상은 점으로 구분된 문자열 형식을 `"."`으로 분할하는 대신, SQLAlchemy 2.1에서 추가된 `ForeignKey.target_tokens` 및 `ForeignKey.target_table_key` 접근자를 사용하여 찾습니다. 스키마, 테이블, 열 이름 안의 점은 이름 사이의 구분자와 구별할 수 없으므로, 이전에는 대상 이름에 점이 포함된 외래 키가 자동 생성 렌더링과 배치 마이그레이션에서 잘못 파싱되었습니다. 이러한 접근자가 없는 SQLAlchemy 2.0에서 실행할 때는 계속해서 점으로 구분된 문자열을 분할합니다. 최초 풀 리퀘스트를 제공한 Gyanu Mayank님께 감사드립니다.

  참고: [#1860](https://github.com/sqlalchemy/alembic/issues/1860)

## 1.19.1

릴리스: August 8, 2026

### bug

- **[bug] [autogenerate]**

  [#508](https://github.com/sqlalchemy/alembic/issues/508)에서 구현된 체크 제약 조건 감지가 열에 바인딩된 체크 제약 조건을 고려하지 않아 잘못된 자동 생성 감지로 이어지던 버그를 수정했습니다.

  참고: [#1842](https://github.com/sqlalchemy/alembic/issues/1842)

## 1.19.0

릴리스: August 4, 2026

### changed

- **[changed] [installation]**

  환경 업데이트:

  - 이제 Trove 분류자에 Python 3.15가 포함되며, 이 버전은 이제 CI 통합의 일부입니다
  - 이전에 누락되었던 Python 3.14도 Trove 분류자에 추가되었습니다
  - 타입 어노테이션에 [**PEP 604**](https://peps.python.org/pep-0604/) 스타일 유니언 구현

### feature

- **[feature] [autogenerate]**

  이제 자동 생성은 기본 자동 생성 동작의 일부로 이름 있는 CHECK 제약 조건의 추가와 제거를 감지합니다. 감지는 이름만을 기준으로 합니다. 비교를 위해 여러 백엔드에 걸쳐 SQL 표현식을 안정적으로 정규화하는 것은 일반적으로 실현 가능하지 않으므로, 이름이 변경되지 않은 제약 조건은 표현식 텍스트와 관계없이 동등한 것으로 간주합니다. 이 동작은 `alembic.autogenerate.checkconstraint_byname`이라는 이름의 플러그인으로 구현되어 있으며, 원하지 않는 경우 [`EnvironmentContext.configure.autogenerate_plugins`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") 목록에서 제외하여 비활성화할 수 있습니다. Francois van Kempen님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [CHECK 제약 조건 감지하기](autogenerate.md#autogenerate-check-constraints)

  참고: [#508](https://github.com/sqlalchemy/alembic/issues/508)

### bug

- **[bug] [commands]**

  오프라인(`--sql`) 모드에서 `base`로 `stamp`나 `downgrade`를 실행하면 `DROP TABLE alembic_version` 문을 내보내는 반면, 온라인 모드의 동일한 작업은 버전 테이블을 결코 삭제하지 않던 불일치를 수정했습니다. 오프라인 모드는 더 이상 이 `DROP`을 내보내지 않으며 온라인 동작과 일치합니다. 버전 테이블은 존재하지 않을 때 계속해서 생성되며, 오프라인에서만 발생하던 불필요한 삭제만 제거되었습니다. imurodl님이 풀 리퀘스트를 제공했습니다.

  참고: [#1822](https://github.com/sqlalchemy/alembic/issues/1822)

## 1.18.5

릴리스: June 25, 2026

### usecase

- **[usecase] [commands]**

  [`merge()`](api/commands.md#alembic.command.merge "alembic.command.merge") 명령에 `--splice` 지원을 추가했습니다. 이전에는 merge 명령이 헤드가 아닌 리비전을 병합하려 할 때 `--splice`를 사용하라고 제안했지만, 실제로는 명령이 이 플래그를 받아들이지 않았습니다. 이제 `splice` 매개변수를 명령줄 인터페이스와 [`command.merge()`](api/commands.md#alembic.command.merge "alembic.command.merge") 함수 모두에서 사용할 수 있으며, 이는 [`command.revision()`](api/commands.md#alembic.command.revision "alembic.command.revision")의 기존 지원과 일치합니다. Kadir Can Ozden님이 풀 리퀘스트를 제공했습니다.

  참고: [#1712](https://github.com/sqlalchemy/alembic/issues/1712)
- **[usecase] [environment]**

  [`ScriptDirectory.get_heads()`](api/script.md#alembic.script.ScriptDirectory.get_heads "alembic.script.ScriptDirectory.get_heads")에 [`ScriptDirectory.get_heads.consider_depends_on`](api/script.md#alembic.script.ScriptDirectory.get_heads.params.consider_depends_on "alembic.script.ScriptDirectory.get_heads") 매개변수를 추가했습니다. `True`로 설정하면 `depends_on`을 통해 다른 리비전의 의존 대상이기도 한 헤드 리비전이 결과에서 제외되어, 모든 업그레이드를 실행한 후 `alembic_version` 테이블에 존재할 실질적인 헤드와 일치하게 됩니다.

  참고: [#1806](https://github.com/sqlalchemy/alembic/issues/1806)

### bug

- **[bug] [autogenerate]**

  `postgresql_include`처럼 시퀀스 안에 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 객체를 포함하는 방언 키워드 인수의 렌더링을 수정했습니다. 이전에는 이러한 인수가 `repr()`을 사용하여 렌더링되어 생성된 마이그레이션 스크립트에 유효하지 않은 Python 코드가 만들어졌습니다. 이제 리스트나 튜플 값 안의 Column 객체는 문자열 열 이름으로 올바르게 렌더링됩니다. Ajay Singh님이 풀 리퀘스트를 제공했습니다.

  참고: [#1258](https://github.com/sqlalchemy/alembic/issues/1258)
- **[bug] [mysql]**

  MySQL의 `ENUM` 데이터 타입에 대해 개별 enum 값이 동등한지 확인하는 타입 비교를 구현했습니다. 어느 한쪽에 추가 항목이 있으면 diff를 생성합니다. 순서 변경은 diff를 생성하지 않습니다. Furkan Köykıran님이 풀 리퀘스트를 제공했습니다.

  참고: [#1745](https://github.com/sqlalchemy/alembic/issues/1745), [#779](https://github.com/sqlalchemy/alembic/issues/779)
- **[bug] [operations]**

  [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")의 `inline_references` 매개변수가 인라인 `REFERENCES` 절을 렌더링할 때 `ON DELETE`, `ON UPDATE`, `DEFERRABLE`, `INITIALLY`, `MATCH`와 같은 외래 키 참조 동작을 포함하지 않던 버그를 수정했습니다.

  참고: [#1820](https://github.com/sqlalchemy/alembic/issues/1820)

## 1.18.4

릴리스: February 10, 2026

### bug

- **[bug] [operations]**

  `primary_key=True`인 `Column`을 추가할 때 “PRIMARY KEY” 키워드를 자동으로 인라인 렌더링하던 [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")의 동작을 되돌렸습니다. 버전 1.18.2에서 추가된 이 자동 동작은 이제 새로운 [`Operations.add_column.inline_primary_key`](ops.md#alembic.operations.Operations.add_column.params.inline_primary_key "alembic.operations.Operations.add_column") 매개변수를 통해 명시적으로 선택해야 합니다. 이 변경은 별도의 기본 키 제약 조건을 렌더링하는 기능에 영향을 주지 않으면서, `primary_key=True`여야 하는 PostgreSQL SERIAL 열을 렌더링하는 기능을 복원합니다. 또한 [`Operations.add_column.inline_references`](ops.md#alembic.operations.Operations.add_column.params.inline_references "alembic.operations.Operations.add_column") 매개변수와의 일관성을 제공하고 사용자가 SQL 생성을 명시적으로 제어할 수 있게 합니다.

  PRIMARY KEY를 인라인으로 렌더링하려면 [`Operations.add_column.inline_primary_key`](ops.md#alembic.operations.Operations.add_column.params.inline_primary_key "alembic.operations.Operations.add_column") 매개변수를 `True`로 설정하여 사용합니다:

  ```python
  op.add_column(
      "my_table",
      Column("id", Integer, primary_key=True),
      inline_primary_key=True
  )
  ```

  참고: [#1232](https://github.com/sqlalchemy/alembic/issues/1232)

## 1.18.3

릴리스: January 29, 2026

### bug

- **[bug] [autogenerate]**

  [#1771](https://github.com/sqlalchemy/alembic/issues/1771)로 인한 버전 1.18.0의 회귀를 수정했습니다. 이 회귀에서는 외래 키 제약 조건이 최초 테이블 로드에 포함되지 않은 테이블을 참조하면 자동 생성이 `NoReferencedTableError`를 발생시켰습니다. 여기에는 [`EnvironmentContext.configure.include_name`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure") 콜러블로 걸러진 테이블이나 최초 리플렉션 실행에 포함되지 않은 원격 스키마의 테이블이 포함됩니다.

  [#1771](https://github.com/sqlalchemy/alembic/issues/1771)의 변경은 외래 키로만 참조되고 주 리플렉션 실행에는 명시적으로 포함되지 않은 테이블에 대한 추가 리플렉션 쿼리를 없애는 성능 최적화였습니다. 그러나 이 최적화로 인해 의도치 않게 이러한 참조 대상 테이블에 대한 `Table` 객체의 생성이 제거되어, 해당 테이블을 가리키는 외래 키 제약 조건을 처리할 때 자동 생성이 실패했습니다.

  이 수정은 리플렉션되지 않은 외래 키 대상에 대해 자리 표시자 `Table` 객체를 생성하여, [#1771](https://github.com/sqlalchemy/alembic/issues/1771)의 성능 개선을 유지하면서 자동 생성 비교가 오류 없이 진행되도록 합니다. 여러 외래 키가 걸러진 동일한 테이블의 서로 다른 열을 참조하는 경우, 자리 표시자 테이블에는 필요한 모든 열이 누적됩니다. 이러한 자리 표시자 테이블은 [`EnvironmentContext.configure.include_object`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure") 콜러블을 사용하여 `ForeignKeyConstraint` 객체를 검사할 때 보일 수 있으며, 이름과 스키마, 그리고 존재하는 관련 열에 대한 기본 열 정보를 갖습니다.

  참고: [#1787](https://github.com/sqlalchemy/alembic/issues/1787)
- **[bug] [general]**

  SQLAlchemy 객체가 제네릭 타입 첨자를 지원해야 하는 [#1669](https://github.com/sqlalchemy/alembic/issues/1669)로 인한 회귀를 수정했습니다. 이전 SQLAlchemy 1.4 시리즈에서는 이를 위해 버전 1.4.23이 필요합니다. 최소 요구 사항을 1.4.0 대신 버전 1.4.23을 요구하도록 변경했습니다.

  참고: [#1788](https://github.com/sqlalchemy/alembic/issues/1788)

## 1.18.2

릴리스: January 28, 2026

### usecase

- **[usecase] [operations]**

  이제 [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")을 사용할 때 `Column`의 `primary_key` 매개변수가 적용되며, ADD COLUMN 지시문 안에 “PRIMARY KEY” 키워드를 인라인으로 내보냅니다. 이는 엄밀히 구문상의 개선일 뿐이며, 열의 기본 키 상태를 기존 기본 키 제약 조건이나 기본 키에 열을 추가하는 데 대한 특정 백엔드의 제한과 조정하려는 시도는 하지 않습니다.

  참고

  버전 1.18.4부터 이 동작은 `Column` 객체에 `primary_key=True`가 설정되었을 때 자동으로 발생하는 대신, [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")의 새로운 [`Operations.add_column.inline_primary_key`](ops.md#alembic.operations.Operations.add_column.params.inline_primary_key "alembic.operations.Operations.add_column") 매개변수를 통해 명시적으로 선택하도록 변경되었습니다.

  참고: [#1232](https://github.com/sqlalchemy/alembic/issues/1232)
- **[usecase] [operations]**

  [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")에 `inline_references` 매개변수를 추가했습니다. 이를 통해 `REFERENCES` 절을 별도의 `ADD CONSTRAINT` 지시문이 아니라 `ADD COLUMN` 지시문 안에 인라인으로 렌더링할 수 있습니다. 이 구문은 PostgreSQL, Oracle, MySQL 5.7+, MariaDB 10.5+에서 지원되며, null을 허용하는 외래 키 열을 추가할 때 전체 테이블 유효성 검사를 피하여 큰 테이블에서 성능상의 이점을 제공할 수 있습니다.

  참고: [#1780](https://github.com/sqlalchemy/alembic/issues/1780)

### bug

- **[bug] [typing]**

  [`AlterColumnOp.server_default`](api/operations.md#alembic.operations.ops.AlterColumnOp.params.server_default "alembic.operations.ops.AlterColumnOp")와 [`AlterColumnOp.existing_server_default`](api/operations.md#alembic.operations.ops.AlterColumnOp.params.existing_server_default "alembic.operations.ops.AlterColumnOp") 매개변수가 `null()`과 `text()` 같은 일반적인 SQLAlchemy SQL 구성 요소를 수용하지 못하던 타이핑 문제를 수정했습니다. Sebastian Kreft님이 풀 리퀘스트를 제공했습니다.

  참고

  이 수정은 1.4.23 이전의 오래된 SQLAlchemy 버전과 호환되지 않습니다.

  참고: [#1669](https://github.com/sqlalchemy/alembic/issues/1669)

## 1.18.1

릴리스: January 14, 2026

### bug

- **[bug] [autogenerate]**

  새 플러그인 시스템에서 구성된 로거가 로거를 식별하기 위해 `__name__` 토큰을 올바르게 사용하지 않던 문제를 수정했습니다.

  참고: [#1779](https://github.com/sqlalchemy/alembic/issues/1779)
- **[bug] [operations]**

  `isolate_from_table=True`와 관련된 SQLAlchemy 2.1 및 사용 중단 경고에 관한 변경을 개정했습니다. 릴리스 2.1의 추가 개발로 이 매개변수가 수정될 방식이 변경되었습니다.

## 1.18.0

릴리스: January 9, 2026

### feature

- **[feature] [operations]**

  alembic을 “verbose” 모드로 실행하면, 이제 alembic은 어느 파일에서 구성을 로드하는지 나타내는 메시지를 로깅합니다.

  참고: [#1737](https://github.com/sqlalchemy/alembic/issues/1737)
- **[feature] [autogenerate]**

  이제 자동 생성 리플렉션 작업은 SQLAlchemy 2.0에서 도입된 “대량(bulk)” 인스펙터 메서드를 사용합니다. 이 메서드는 PostgreSQL과 Oracle을 포함한 일부 방언에서 일괄 쿼리를 사용하여 테이블 컬렉션 전체를 O(N)이 아닌 O(1)개의 쿼리로 리플렉션합니다.

  참고: [#1771](https://github.com/sqlalchemy/alembic/issues/1771)
- **[feature] [autogenerate]**

  릴리스 1.18.0은 서드파티 확장의 자동 로딩과 환경별로 구성 가능한 자동 생성 비교 기능을 가능하게 하는 플러그인 시스템을 도입합니다.

  [`Plugin`](api/plugins.md#alembic.runtime.plugins.Plugin "alembic.runtime.plugins.Plugin") 클래스는 [`Operations.register_operation()`](ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation")과 [`Operations.implementation_for()`](ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for") 같은 Alembic의 기존 확장 지점에 핸들러를 등록하는 확장을 위한 공통 인터페이스를 제공합니다. 자동 생성 비교 핸들러를 등록하는 새 인터페이스인 [`Plugin.add_autogenerate_comparator()`](api/plugins.md#alembic.runtime.plugins.Plugin.add_autogenerate_comparator "alembic.runtime.plugins.Plugin.add_autogenerate_comparator")는 새로운 [`EnvironmentContext.configure.autogenerate_plugins`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") 매개변수를 사용하여 환경별로 사용자 지정 구성할 수 있는 자동 생성 비교 기능을 제공합니다.

  이 변경은 `alembic-utils`와 같이 잘 알려진 Alembic 애드온에 영향을 주지 않으며, 이러한 애드온은 이전과 같이 계속 동작합니다. 다만 이러한 애드온은 앞으로 플러그인 엔트리포인트를 제공할 수 있습니다.

  이 변경의 일부로 Alembic의 자동 생성 비교 기능은 `alembic.autogenerate` 네임스페이스 아래의 일련의 내부 플러그인으로 재구성되었습니다. 이 플러그인들은 [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure") 호출에서 새 매개변수 [`EnvironmentContext.configure.autogenerate_plugins`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure")를 사용하여 포함 및/또는 제외 대상으로 개별적으로 또는 묶어서 지정할 수 있습니다. 서드파티 비교 플러그인도 이 매개변수에 지정할 수 있습니다.

  새로운 [`Plugin`](api/plugins.md#alembic.runtime.plugins.Plugin "alembic.runtime.plugins.Plugin") 클래스에 대한 전체 문서와 자동 생성에 특화된 사용 방법은 [플러그인](api/plugins.md#alembic-plugins-toplevel)을 참고하세요.

### usecase

- **[usecase] [environment]**

  이제 `file_template` 구성 옵션이 디렉터리 경로를 지원하여 마이그레이션 파일을 하위 디렉터리로 정리할 수 있습니다. `file_template`에 디렉터리 구분자를 사용하면(예: `%(year)d/%(month).2d/%(day).2d_%(rev)s_%(slug)s`) Alembic이 필요한 디렉터리 구조를 자동으로 생성합니다. 이후 명령에서 리비전 파일을 찾을 수 있도록 이 기능을 사용할 때는 `recursive_version_locations` 설정을 `true`로 지정해야 합니다.

  참고: [#1774](https://github.com/sqlalchemy/alembic/issues/1774)
- **[usecase] [operations]**

  SQLAlchemy 2.1에서 추가된, 제약 조건 추가/삭제 시의 사용 중단 경고를 피합니다. SQLAlchemy 2.1 이상에서 실행할 때 `isolate_from_table=True`를 명시적으로 설정하여 <https://github.com/sqlalchemy/sqlalchemy/issues/13006> 에서 추가된 변경 사항과 alembic이 호환되도록 합니다.

  참고

  이 변경은 Alembic 1.18.1에서 개정되었습니다. SQLAlchemy 2.1의 추가 개발로 인해 추가 조정이 필요했습니다.

### bug

- **[bug] [postgresql]**

  기본 키가 아닌 열의 PostgreSQL 시퀀스 기본값이 자동 생성을 실행할 때마다 변경된 것으로 잘못 감지되던 문제를 수정했습니다. 서버 기본값 비교 로직이 비교를 방해하는, 서버가 추가한 `::regclass` 표현식을 걸러내도록 조정되었습니다.

  참고: [#1507](https://github.com/sqlalchemy/alembic/issues/1507)
- **[bug] [mssql]**

  Microsoft SQL Server에서 [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column")과 함께 [`Operations.alter_column.comment`](ops.md#alembic.operations.Operations.alter_column.params.comment "alembic.operations.Operations.alter_column") 매개변수를 사용할 때 열 주석을 추가/갱신/삭제하는 DDL을 구현했습니다. 이전에는 이러한 기능이 SQL Server에 구현되어 있지 않아 `UnsupportedCompilationError`를 발생시켰습니다.

  참고: [#1755](https://github.com/sqlalchemy/alembic/issues/1755)

## 1.17.2

릴리스: November 14, 2025

### feature

- **[feature] [operations]**

  [`Operations.implementation_for()`](ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for")에 [`Operations.implementation_for.replace`](ops.md#alembic.operations.Operations.implementation_for.params.replace "alembic.operations.Operations.implementation_for") 매개변수를 추가하여 기존 작업 구현을 교체할 수 있게 했습니다. 이를 통해 [`CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp")와 같은 기존 작업을 직접 확장할 수 있습니다. justanothercatgirl님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [기존 작업 확장하기](api/operations.md#operations-extending-builtin)

  참고: [#1750](https://github.com/sqlalchemy/alembic/issues/1750)

### bug

- **[bug] [mssql]**

  SQL Server 방언에서 ALTER COLUMN 중에 기존 기본값 제약 조건에 대해 자동으로 내보내는 DROP이 열의 기본값 수정 전뿐만 아니라 열의 타입 변경 전에도 이루어져야 하던 문제를 수정했습니다.

  참고: [#1744](https://github.com/sqlalchemy/alembic/issues/1744)

## 1.17.1

릴리스: October 28, 2025

### usecase

- **[usecase] [commands]**

  [`command.current()`](api/commands.md#alembic.command.current "alembic.command.current") 명령에 [`command.current.check_heads`](api/commands.md#alembic.command.current.params.check_heads "alembic.command.current") 매개변수를 추가했으며, 명령줄에서는 `alembic current`의 `--check-heads` 옵션으로 사용할 수 있습니다. 이는 모든 헤드 리비전이 데이터베이스에 적용되었는지 검사하고, 그렇지 않으면 [`DatabaseNotAtHead`](api/exceptions.md#alembic.util.exc.DatabaseNotAtHead "alembic.util.exc.DatabaseNotAtHead")를 발생시킵니다(명령줄에서는 0이 아닌 종료 코드로 종료합니다). 이 매개변수는 쿡북 레시피 [현재 데이터베이스 리비전이 head인지 확인하기](cookbook.md#cookbook-check-heads)와 동등하게 동작합니다. Stefan Scherfke님이 풀 리퀘스트를 제공했습니다.

  참고: [#1705](https://github.com/sqlalchemy/alembic/issues/1705)

### bug

- **[bug] [commands]**

  사용자 지정 리비전 식별자에 ‘:’ 문자를 허용하지 않습니다. 이전에는 리비전 ID에 콜론을 사용하면(예: ‘REV:1’) 리비전이 생성되었지만, 콜론이 리비전 범위 구문과 겹치기 때문에 콜론이 포함된 리비전은 다른 명령에서 올바르게 해석되지 않았습니다. Kim Wooseok님이 풀 리퀘스트를 제공했으며 최초 구현은 Hrushikesh Patil님이 작성했습니다.

  참고: [#1540](https://github.com/sqlalchemy/alembic/issues/1540)

## 1.17.0

릴리스: October 11, 2025

- **[change] [tests]**

  최상위 테스트 실행기가 `nox`를 사용하도록 변경되었으며, `noxfile.py`와 몇 가지 포함 모듈이 추가되었습니다. `tox.ini` 파일은 그대로 남아 있어 당분간 `tox` 실행이 계속 동작하지만, 결국 제거될 예정이며 앞으로의 개선과 유지 관리는 `noxfile.py`에 대해서만 이루어집니다.
- **[change] [general]**

  Python 3.9가 EOL이 되었으므로 이제 최소 Python 버전은 3.10입니다.

## 1.16.5

릴리스: August 27, 2025

### bug

- **[bug] [mysql]**

  MySQL 방언에서 인덱스 표현식의 Python 측 자동 생성 렌더링을 SQLAlchemy의 MySQL 인덱스 표현식 규칙에 맞추어 수정했습니다. david-fed님이 풀 리퀘스트를 제공했습니다.

  참고: [#1492](https://github.com/sqlalchemy/alembic/issues/1492)
- **[bug] [config]**

  새로운 pyproject.toml 구성이 `truncate_slug_length` 매개변수에 사용된 정수 값을 파싱하지 못하던 문제를 수정했습니다. Luís Henrique Allebrandt Schunemann님이 풀 리퀘스트를 제공했습니다.

  참고: [#1709](https://github.com/sqlalchemy/alembic/issues/1709)

## 1.16.4

릴리스: July 10, 2025

### bug

- **[bug] [config]**

  새로운 `pyproject.toml` 지원에서 `recursive_version_locations`와 `sourceless` 구성 매개변수에 사용되는 것과 같은 불리언 값이 허용되지 않던 문제를 수정했습니다.

  참고: [#1694](https://github.com/sqlalchemy/alembic/issues/1694)

## 1.16.3

릴리스: July 8, 2025

### usecase

- **[usecase] [commands]**

  새로운 `pyproject` 템플릿과 `async` 템플릿을 결합한 새 `pyproject_async` 템플릿을 추가했습니다. Alc-Alc님이 풀 리퀘스트를 제공했습니다.

  참고: [#1683](https://github.com/sqlalchemy/alembic/issues/1683)
- **[usecase] [autogenerate]**

  ”module” 쓰기 후(post-write) 훅을 추가합니다. 이 훅 유형은 console_scripts 훅과 거의 동일하지만, black의 `console_script`를 사용하는 대신 `python -m black`을 실행합니다. 주로 콘솔 스크립트가 없는 도구(예: ruff)에 유용하지만, 경로로 실행 파일을 찾는 대신 실행 중인 인터프리터에서 사용할 수 있는 ruff 모듈을 찾는다는 점에서 console_scripts 훅에 더 가까운 의미를 갖습니다. Frazer McLean님이 풀 리퀘스트를 제공했습니다.

  참고: [#1686](https://github.com/sqlalchemy/alembic/issues/1686)

### bug

- **[bug] [autogenerate]**

  마이그레이션 스크립트에서 `server_default=FetchedValue()` 앞에 `sa.` 접두사가 붙도록 렌더링을 수정했습니다. david-fed님이 풀 리퀘스트를 제공했습니다.

  참고: [#1633](https://github.com/sqlalchemy/alembic/issues/1633)
- **[bug] [autogenerate]**

  [`CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") 객체에 속한 외래 키 제약 조건을, 객체가 비공개 생성자 인수를 통해 `MetaData` 컬렉션을 참조하지 않는 경우 렌더링하지 못하던 자동 생성 렌더링 버그를 수정했습니다. 이 인수는 Alembic 문서의 쿡북 절에 있는 레시피를 포함하여 사용자 정의 rewriter 레시피에서는 보통 전달되지 않습니다.

  참고: [#1692](https://github.com/sqlalchemy/alembic/issues/1692)

## 1.16.2

릴리스: June 16, 2025

### bug

- **[bug] [autogenerate]**

  [`Operations.create_foreign_key()`](ops.md#alembic.operations.Operations.create_foreign_key "alembic.operations.Operations.create_foreign_key") 작업을 렌더링할 때 `dialect_kwargs`의 방언별 키워드 인수가 렌더링되지 않던 문제를 수정했습니다. 이로 인해 [#1635](https://github.com/sqlalchemy/alembic/issues/1635)와 같은 다른 이슈와 마찬가지로, [`ops.CreateForeignKeyOp`](api/operations.md#alembic.operations.ops.CreateForeignKeyOp "alembic.operations.ops.CreateForeignKeyOp")를 수정하는 사용자 지정 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 레시피를 사용할 때 방언별 키워드가 렌더링되지 않았습니다. Justin Malin님이 풀 리퀘스트를 제공했습니다.

  참고: [#1671](https://github.com/sqlalchemy/alembic/issues/1671)
- **[bug] [command]**

  기존 파일에 내용을 덧붙일 때 줄바꿈 두 개를 포함하도록 `pyproject.toml`의 렌더링을 수정했습니다. Jonathan Vanasco님이 풀 리퀘스트를 제공했습니다.

  참고: [#1679](https://github.com/sqlalchemy/alembic/issues/1679)

## 1.16.1

릴리스: May 21, 2025

### bug

- **[bug] [command]**

  템플릿의 정규 출처로 [`Config.get_template_directory()`](api/config.md#alembic.config.Config.get_template_directory "alembic.config.Config.get_template_directory")를 사용하던 것을 제거한 `pathlib` 리팩터링으로 인한 회귀를 수정했습니다. 이 메서드는 여전히 존재했지만, flask-migrate의 경우처럼 사용자 지정 config 서브클래스에 대해 더 이상 참조되지 않았습니다.

  참고: [#1660](https://github.com/sqlalchemy/alembic/issues/1660)
- **[bug] [command]**

  `pathlib` 리팩터링으로 인해 “missing template” 오류 메시지가 찾을 수 없는 템플릿의 이름을 렌더링하지 못하던 회귀를 수정했습니다.

  참고: [#1659](https://github.com/sqlalchemy/alembic/issues/1659)

## 1.16.0

릴리스: May 21, 2025

### feature

- **[feature] [environment]**

  Alembic에 선택적인 [**PEP 621**](https://peps.python.org/pep-0621/) 지원을 추가하여, 소스 코드와 관련된 모든 구성(예: 로컬 파일 경로, 쓰기 후 훅 구성 등)을 프로젝트의 `pyproject.toml` 파일에서 구성할 수 있게 했습니다. 기본적인 [**PEP 621**](https://peps.python.org/pep-0621/) 설정을 보여 주는 새 초기화 템플릿 `pyproject`가 추가되었습니다.

  TOML 형식은 Python 프로젝트의 기존 소스 코드 구성과 더 잘 통합될 뿐 아니라 더 유연한 구조를 허용하여, `version_locations`와 `prepend_sys_path` 같은 구성 항목을 `ConfigParser` 형식에서 사용하는 경로 구분 문자 없이 경로 문자열의 리스트로 구성할 수 있습니다. 이 기능은 사용될 때 `pyproject.toml` 파일의 절대 상위 디렉터리로 치환되는 `%(here)s` 토큰을 계속 지원합니다.

  [**PEP 621**](https://peps.python.org/pep-0621/) 기능은 소스 코드 구성 및 생성과 관련된 구성 값만 지원합니다. 데이터베이스 연결이나 로깅의 구성은 지원하지 않으며, 이들은 “배포” 구성 범주에 남아 계속해서 `alembic.ini`, 또는 `env.py` 파일이 정한 구성 방법에 속합니다. 소스 코드 구성을 위한 `pyproject.toml`과 `env.py`에서 정한 사용자 지정 데이터베이스/로깅 구성 방법을 조합하여 사용하면 `alembic.ini` 파일을 완전히 생략할 수 있습니다.

  더 보기

  [설정에 pyproject.toml 사용하기](tutorial.md#using-pep-621)

  참고: [#1082](https://github.com/sqlalchemy/alembic/issues/1082)
- **[feature] [commands]**

  [`CommandLine`](api/config.md#alembic.config.CommandLine "alembic.config.CommandLine")에 새로운 [`CommandLine.register_command()`](api/config.md#alembic.config.CommandLine.register_command "alembic.config.CommandLine.register_command") 메서드를 추가했습니다. 최소한의 코드로 Alembic의 명령줄 도구에 사용자 지정 명령을 쉽게 추가할 수 있도록 하기 위한 것으로, 이전에는 이 로직이 내부에 포함되어 있어 공개적으로 접근할 수 없었습니다. 이 사용법을 보여 주는 새 레시피가 추가되었습니다. Mikhail Bulash님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [CommandLine을 사용자 지정 명령으로 확장하기](cookbook.md#custom-commandline)

  참고: [#1610](https://github.com/sqlalchemy/alembic/issues/1610)

### usecase

- **[usecase] [environment]**

  ConfigParser(예: `alembic.ini`) 구성에 기존 `version_path_separator` 옵션을 대체하는 새 옵션 `path_separator`를 추가했습니다. `path_separator`는 `version_locations` 옵션과 `prepend_sys_path` 옵션 모두에서 인식될 경로 구분 문자를 지정하며, 기본값은 `os.pathsep`의 값을 사용해야 함을 나타내는 `os`입니다.

  새 어트리뷰트는 필요한 OS별 경로 분할을 `prepend_sys_path` 옵션에 적용하여, 콜론이 있는 드라이브 문자를 포함하는 윈도우 경로가 의도치 않게 분할되지 않게 합니다. 이전에는 OS별 경로 분할을 `version_locations` 옵션에서만 사용할 수 있었습니다.

  `path_separator`를 지정하지 않은 기존 설치는 계속해서 이전 동작을 사용합니다. 이 동작에서는 `version_locations`에 대해 `version_path_separator`를 구성할 수 있고, `prepend_sys_path`는 계속해서 공백/쉼표/콜론으로 분할됩니다. 이러한 폴백 상황에서는 사용 중단 경고가 발생합니다.

  [설정에 pyproject.toml 사용하기](tutorial.md#using-pep-621)에 자세히 설명된 새로운 `pyproject.toml` 구성을 사용하면, TOML 기반 구성이 버전 위치와 sys path 요소를 리스트로 구성하므로 “경로 구분자” 문제 전체를 피할 수 있고 `path_separator`와 같은 매개변수가 필요하지 않습니다.

  Mike Werezak님이 풀 리퀘스트를 제공했습니다.

  참고: [#1330](https://github.com/sqlalchemy/alembic/issues/1330)
- **[usecase] [operations]**

  `ADD COLUMN`과 `DROP COLUMN` 작업에 `IF [NOT] EXISTS`를 렌더링하는 [`Operations.add_column.if_not_exists`](ops.md#alembic.operations.Operations.add_column.params.if_not_exists "alembic.operations.Operations.add_column")와 [`Operations.drop_column.if_exists`](ops.md#alembic.operations.Operations.drop_column.params.if_exists "alembic.operations.Operations.drop_column")를 추가했습니다. 이는 PostgreSQL, MariaDB와 같은 일부 데이터베이스 백엔드 및 서드파티 백엔드에서 사용할 수 있는 기능입니다. 이 매개변수들은 자동 생성 렌더링도 지원하므로 사용자 지정 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")를 통해 자동 생성 스크립트에 추가할 수 있습니다. Louis-Amaury Chaib(@lachaib)님이 풀 리퀘스트를 제공했습니다.

  참고: [#1626](https://github.com/sqlalchemy/alembic/issues/1626)
- **[usecase] [operations]**

  [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint")에 `DROP CONSTRAINT IF EXISTS`를 렌더링하는 [`Operations.drop_constraint.if_exists`](ops.md#alembic.operations.Operations.drop_constraint.params.if_exists "alembic.operations.Operations.drop_constraint") 매개변수를 추가했습니다. 이 매개변수는 자동 생성 렌더링도 지원하므로 사용자 지정 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")를 통해 자동 생성 스크립트에 추가할 수 있습니다. Aaron Griffin님이 풀 리퀘스트를 제공했습니다.

  참고: [#1650](https://github.com/sqlalchemy/alembic/issues/1650)

### bug

- **[bug] [general]**

  Alembic 프로젝트 자체가 Python 패키지 구성에 사용하는 `pyproject.toml` 파일이 라이선스에 대해 갱신된 [**PEP 639**](https://peps.python.org/pep-0639/) 구성을 사용하도록 수정되어, 패키지를 빌드할 때 발생하던 요란한 사용 중단 경고가 없어졌습니다. 이로 인해 setuptools 빌드 요구 사항이 필연적으로 77.0.3으로 올라간다는 점에 유의하세요.

  참고: [#1637](https://github.com/sqlalchemy/alembic/issues/1637)
- **[bug] [environment]**

  사용 중단된 `utcnow()` 함수의 사용으로 경고가 발생하던 문제를 수정했습니다. `now(UTC)`로 대체되었습니다. Jens Tröger님이 풀 리퀘스트를 제공했습니다.

  참고: [#1643](https://github.com/sqlalchemy/alembic/issues/1643)
- **[bug] [autogenerate]**

  자동 생성에서 렌더링되는 [`Operations.execute()`](ops.md#alembic.operations.Operations.execute "alembic.operations.Operations.execute") 작업(필연적으로 [`ExecuteSQLOp`](api/operations.md#alembic.operations.ops.ExecuteSQLOp "alembic.operations.ops.ExecuteSQLOp")를 포함하는 사용자 지정 writer를 사용할 때만 해당)이, 이제 접두사 네임스페이스와 함께 작업을 렌더링할 때 `configure.alembic_module_prefix`에 구성된 값을 올바르게 반영합니다. 이전에는 이 값이 `op.`로 하드코딩되어 있었습니다. Avery Fischer님이 풀 리퀘스트를 제공했습니다.

  참고: [#1656](https://github.com/sqlalchemy/alembic/issues/1656)
- **[bug] [autogenerate]**

  이제 자동 생성 과정은 마이그레이션을 생성할 때 대상 데이터베이스에서 리플렉션된 모든 제약 조건과 인덱스의 이름에 [`Operations.f()`](ops.md#alembic.operations.Operations.f "alembic.operations.Operations.f") 수정자를 적용합니다. 그 결과 마이그레이션 작업이 진행될 때 이 이름들에 이후의 명명 규칙이 적용되지 않습니다. 리플렉션된 객체에는 이미 데이터베이스에 존재하는 정확한 이름이 포함되어 있으므로 이러한 이름을 수정해서는 안 됩니다. 이 수정은 `%(constraint_name)s` 토큰이 포함된 사용자 지정 명명 규칙을 사용할 때 이름이 이중으로 처리되어 마이그레이션 실행 시 오류로 이어지던 문제를 해결합니다.

  참고: [#264](https://github.com/sqlalchemy/alembic/issues/264)

### refactored

- **[refactored] [environment]**

  이제 command, config, script 모듈은 내부 경로 조작에 `os.path()` 연산 대신 `pathlib.Path`를 사용합니다. 이는 공개 API 함수와 비공개(즉 밑줄로 시작하는) API 함수 모두에 다음과 같은 영향을 줍니다.

  - 파일 및 디렉터리 경로를 문자열로 나타내는 매개변수를 받는 공개 API 함수는 계속해서 그렇게 동작하지만, 이제 `os.PathLike` 객체도 받습니다.
  - `ScriptDirectory.dir`, [`Config.config_file_name`](api/config.md#alembic.config.Config.config_file_name "alembic.config.Config.config_file_name")처럼 디렉터리 경로를 문자열로 반환하는 공개 API 함수와 접근자는 계속해서 그렇게 동작합니다.
  - 이전에 디렉터리 경로를 문자열로 반환하던 비공개 API 함수와 접근자, 즉 밑줄이 앞에 붙은 모든 것은 이제 대신 Path 객체를 반환할 수 있습니다.

## 1.15.2

릴리스: March 28, 2025

### bug

- **[bug] [autogenerate]**

  자동 생성을 위해 op 지시문을 렌더링할 때 [`AlterColumnOp`](api/operations.md#alembic.operations.ops.AlterColumnOp "alembic.operations.ops.AlterColumnOp")의 “modified_name”이 고려되지 않던 문제를 수정했습니다. 자동 생성은 열 이름의 변경을 감지할 수 없지만, 그럼에도 이 문제는 rewriter 레시피에서 이 어트리뷰트를 활용하는 방식에 영향을 주었습니다. lenvk님이 풀 리퀘스트를 제공했습니다.

  참고: [#1635](https://github.com/sqlalchemy/alembic/issues/1635)

## 1.15.1

릴리스: March 4, 2025

### bug

- **[bug] [installation]**

  새로운 [**PEP 621**](https://peps.python.org/pep-0621/) `pyproject.toml` 레이아웃에서 Alembic의 템플릿 파일이 배포판의 `.whl` 파일에 포함되지 못하던 문제를 수정했습니다.

  참고: [#1616](https://github.com/sqlalchemy/alembic/issues/1616)

## 1.15.0

릴리스: March 4, 2025 (yanked due to issue #1616)

### changed

- **[changed] [general]**

  Alembic 1.15.0부터 Python 3.8에 대한 지원이 중단됩니다. 이 버전은 이제 EOL이므로 Alembic 1.15에는 Python 3.9 이상이 필요합니다.
- **[changed] [general]**

  2021년에 EOL이 된 SQLAlchemy 1.3에 대한 지원이 이제 Alembic 버전 1.15.0부터 중단됩니다. Alembic 1.15.0과 함께 사용하려면 SQLAlchemy 버전 1.4 이상이 필요합니다.
- **[changed] [general]**

  설치가 [**PEP 621**](https://peps.python.org/pep-0621/), 즉 `pyproject.toml`을 사용하도록 전환되었습니다.

### usecase

- **[usecase] [autogenerate]**

  이제 인덱스 자동 생성은 레이블을 사용하는 표현식에 대해 레이블을 렌더링합니다. 이는 PostgreSQL에서 레이블 이름을 키로 지정할 수 있는 연산자 클래스를 적용할 때 유용합니다.

  참고: [#1603](https://github.com/sqlalchemy/alembic/issues/1603)
- **[usecase] [autogenerate]**

  명령을 감싸고 diff를 다른 형식으로 출력할 수 있도록 AutogenerateDiffsDetected에 리비전 컨텍스트를 추가합니다. Louis-Amaury Chaib(@lachaib)님이 풀 리퀘스트를 제공했습니다.

  참고: [#1597](https://github.com/sqlalchemy/alembic/issues/1597)

### bug

- **[bug] [environment]**

  업그레이드/다운그레이드 메서드가 공개 함수에 docstring을 요구하는 D103 린터 검사를 통과하도록 마이그레이션 템플릿 파일에 기본적인 docstring을 추가했습니다. Peter Cock님이 풀 리퀘스트를 제공했습니다.

  참고: [#1567](https://github.com/sqlalchemy/alembic/issues/1567)
- **[bug] [autogenerate]**

  Python 코드를 생성할 때 `UniqueConstraint`의 불리언인 `deferrable` 요소가 repr로 변환되지 않고 문자열로 변환되던 자동 생성 렌더링 버그를 수정했습니다.

  참고: [#1613](https://github.com/sqlalchemy/alembic/issues/1613)

## 1.14.1

릴리스: January 19, 2025

### usecase

- **[usecase] [sqlite]**

  [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column")을 단순한 이름 변경에 사용할 때 “ALTER TABLE <t> RENAME COLUMN”을 렌더링하도록 SQLite의 방언을 수정하여, SQLite에 최근 추가된 열 이름 변경 기능을 지원합니다.

  참고: [#1576](https://github.com/sqlalchemy/alembic/issues/1576)

### bug

- **[bug] [environment]**

  윈도우와 같은 일부 플랫폼에서 필요한 tzdata를 tz extras에 추가했습니다. Danipulok님이 풀 리퀘스트를 제공했습니다.

  참고: [#1556](https://github.com/sqlalchemy/alembic/issues/1556)
- **[bug] [autogenerate]**

  ”variant” 타입의 자동 생성 렌더링에서 선두 타입이 제네릭 타입이 아니라 방언별 타입이면 variant를 포착하지 못하던 버그를 수정했습니다.

  참고: [#1585](https://github.com/sqlalchemy/alembic/issues/1585)

## 1.14.0

릴리스: November 4, 2024

### usecase

- **[usecase] [runtime]**

  [`DefaultImpl`](api/ddl.md#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")에 새 훅 [`DefaultImpl.version_table_impl()`](api/ddl.md#alembic.ddl.impl.DefaultImpl.version_table_impl "alembic.ddl.impl.DefaultImpl.version_table_impl")을 추가했습니다. 이를 통해 서드파티 방언이 alembic_version 테이블의 정확한 구조를 정의할 수 있으며, 특정 백엔드에서 올바르게 동작하기 위해 테이블에 특수한 지시문 및/또는 추가 열이 필요한 사용 사례도 포함됩니다. 이는 사용자 확장용 훅이 아니라, 동작하는 alembic_version 테이블을 만들어 내기 위한 방언 구현 훅일 뿐입니다. Maciek Bryński님이 풀 리퀘스트를 제공했습니다.

  참고: [#1560](https://github.com/sqlalchemy/alembic/issues/1560)

## 1.13.3

릴리스: September 23, 2024

### usecase

- **[usecase] [autogenerate]**

  자동 생성 컨텍스트에서 [`CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp"), [`CreateIndexOp`](api/operations.md#alembic.operations.ops.CreateIndexOp "alembic.operations.ops.CreateIndexOp"), [`DropTableOp`](api/operations.md#alembic.operations.ops.DropTableOp "alembic.operations.ops.DropTableOp"), [`DropIndexOp`](api/operations.md#alembic.operations.ops.DropIndexOp "alembic.operations.ops.DropIndexOp")의 `if_exists`와 `if_not_exists` 매개변수를 렌더링합니다. Alembic은 자동 생성 실행 중에 이 매개변수들을 설정하지 않지만, `env.py` 파일에서 사용자 지정 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")를 사용하여 활성화할 수 있으며, 이제 리비전 파일에 렌더링되는 Python 코드의 일부가 됩니다. Louis-Amaury Chaib(@lachaib)님이 풀 리퀘스트를 제공했습니다.
- **[usecase] [environment]**

  줄바꿈이 포함된 경로를 처리하도록 `version_locations` 파싱을 개선합니다.

  참고: [#1509](https://github.com/sqlalchemy/alembic/issues/1509)
- **[usecase] [operations]**

  [`Operations.create_table.if_not_exists`](ops.md#alembic.operations.Operations.create_table.params.if_not_exists "alembic.operations.Operations.create_table")와 [`Operations.drop_table.if_exists`](ops.md#alembic.operations.Operations.drop_table.params.if_exists "alembic.operations.Operations.drop_table")에 대한 지원을 추가하여, 인덱스와 비슷한 방식으로 테이블 작업에 IF [NOT] EXISTS를 렌더링하는 기능을 추가했습니다. Aaron Griffin님이 풀 리퀘스트를 제공했습니다.

  참고: [#1520](https://github.com/sqlalchemy/alembic/issues/1520)

### misc

- **[change] [general]**

  `pyproject.toml`의 `setuptools<69.3` 고정이 제거되었습니다. 이 고정은 pypi에 있는 SQLAlchemy 소스 배포판의 파일 이름을 모두 소문자로 바꾸는 setuptools의 [**PEP 625**](https://peps.python.org/pep-0625/) 변경이 갑자기 적용되는 것을 막기 위한 것이었으며, 더 이상의 뜻밖의 상황을 방지하기 위해 모든 SQLAlchemy 프로젝트로 확대되었습니다. 그러나 이 고정의 존재가 이제 더 새로운 setuptools를 사용하려는 환경의 발목을 잡고 있으므로, 지금쯤이면 빌드 환경이 대체로 setuptools 변경을 수용했을 것이라는 가정 아래 이 변경을 진행하기로 결정했습니다.

## 1.13.2

릴리스: June 26, 2024

### usecase

- **[usecase] [autogenerate]**

  여러 줄 표현식을 지원하도록 계산된 열 비교 함수를 개선합니다. Georg Wicke-Arndt님이 풀 리퀘스트를 제공했습니다.

  참고: [#1391](https://github.com/sqlalchemy/alembic/issues/1391)

### bug

- **[bug] [commands]**

  alembic 명령의 표준 출력에서 긴 메시지가 터미널 너비에 맞게 올바르게 줄바꿈되지 않던 버그를 수정했습니다. Saif Hakim님이 풀 리퀘스트를 제공했습니다.

  참고: [#1384](https://github.com/sqlalchemy/alembic/issues/1384)
- **[bug] [execution]**

  Alembic이 “매개변수 없음”을 나타내기 위해 빈 튜플을 전달하여 `connection.execute()`를 호출하던 내부 문제를 수정했습니다. “빈 시퀀스”는 그 의도가 모호하므로 SQLAlchemy 2.1에서 이 경우는 사용 중단될 예정입니다.

  참고: [#1394](https://github.com/sqlalchemy/alembic/issues/1394)
- **[bug] [tests]**

  테스트 스위트에서 pytest 8.1을 지원하기 위한 수정.

  참고: [#1435](https://github.com/sqlalchemy/alembic/issues/1435)
- **[bug] [autogenerate] [postgresql]**

  PostgreSQL에서 기본 스키마에 속하지 않은 테이블의 serial 열을 자동 생성에서 감지하는 문제를 수정했습니다

  참고: [#1479](https://github.com/sqlalchemy/alembic/issues/1479)

## 1.13.1

릴리스: December 20, 2023

### bug

- **[bug] [autogenerate]**

  두 개가 넘는 인스턴스를 올바르게 연결할 수 있도록 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")를 수정했으며, 여러 `process_revision_directives` 콜러블도 연결할 수 있게 했습니다. zrotceh님이 풀 리퀘스트를 제공했습니다.

  참고: [#1337](https://github.com/sqlalchemy/alembic/issues/1337)
- **[bug] [environment]**

  [`EnvironmentContext.get_x_argument.as_dictionary`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument.params.as_dictionary "alembic.runtime.environment.EnvironmentContext.get_x_argument") 매개변수를 사용하는 [`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument") 메서드가, 명령줄에서 인수 키가 이름만으로, 즉 등호 `=`나 값 없이 전달되면 실패하던 문제를 수정했습니다. 이제 이 조건을 감지하여 해당 키에 대해 빈 문자열을 반환하며, 이는 `=` 기호는 있고 값이 없는 경우의 동작과 일치합니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.

  참고: [#1369](https://github.com/sqlalchemy/alembic/issues/1369)
- **[bug] [autogenerate]**

  다운그레이드 마이그레이션을 생성할 때 `Index`의 “unique” 플래그가 유지되지 않던 문제를 수정했습니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.

  참고: [#1370](https://github.com/sqlalchemy/alembic/issues/1370)
- **[bug] [versioning]**

  두 개의 하위(down) 리비전이 있고 그중 하나가 다른 하나에 의존하는 리비전을 넘어 다운그레이드하면 alembic_version 테이블에 잘못된 상태가 만들어져, 테이블을 수동으로 복구하지 않고는 업그레이드할 수 없게 되던 버전 관리 모델의 버그를 수정했습니다. 훌륭한 작업을 해 주신 Saif Hakim님께 깊이 감사드립니다.

  참고: [#1373](https://github.com/sqlalchemy/alembic/issues/1373)
- **[bug] [typing]**

  mypy “strict” 모드를 통과하도록 pep-484 타이핑을 갱신했습니다. 다만 아직 완료되지 않은 특정 타이핑 요소에 대해서는 모듈별 예외를 포함합니다. 이를 통해 임포트 심볼이 제대로 내보내지지 않는 것과 같이 계속되어 온 특정 타이핑 문제를 잡아낼 수 있습니다.

  참고: [#1377](https://github.com/sqlalchemy/alembic/issues/1377)

## 1.13.0

릴리스: December 1, 2023

### changed

- **[changed] [installation]**

  Alembic 1.13은 이제 Python 3.8 이상을 지원합니다.

  참고: [#1359](https://github.com/sqlalchemy/alembic/issues/1359)

### usecase

- **[usecase] [operations]**

  인덱스 작업의 `if_exists`와 `if_not_exists`를 SQLAlchemy 1.4 시리즈에서도 허용하도록 [#151](https://github.com/sqlalchemy/alembic/issues/151)에서 도입된 로직을 갱신했습니다. 이전에는 이 기능이 실수로 2.0 시리즈를 요구했습니다.

  참고: [#1323](https://github.com/sqlalchemy/alembic/issues/1323)
- **[usecase]**

  `python-dateutil`을 표준 라이브러리 모듈 [zoneinfo](https://docs.python.org/3.11/library/zoneinfo.html#module-zoneinfo)로 대체했습니다. 이 모듈은 Python 3.9에 추가되었으므로 이전 버전에서는 `backports.zoneinfo` 라이브러리를 설치하여 사용할 수 있는 백포트를 설치해야 합니다. `alembic[tz]` 옵션도 이에 맞게 갱신되었습니다.

  참고: [#1339](https://github.com/sqlalchemy/alembic/issues/1339)

### bug

- **[bug] [commands]**

  ”multi-env” 환경 템플릿에서 생성되는 것처럼 여러 최상위 요소를 가진 업그레이드 구조에서 `alembic check` 명령이 올바르게 동작하지 않던 문제를 수정했습니다. Neil Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#1234](https://github.com/sqlalchemy/alembic/issues/1234)
- **[bug] [autogenerate]**

  배치 테이블 수정에서 `create_table_comment()`와 `drop_table_comment()`의 렌더링에 “table”과 “schema” 인수가 포함되던 자동 생성 문제를 수정했습니다. 이 인수들은 이미 최상위 블록의 일부이므로 배치에서는 허용되지 않습니다.

  참고: [#1361](https://github.com/sqlalchemy/alembic/issues/1361)
- **[bug] [postgresql]**

  PostgreSQL 표현식 인덱스 비교 기능에 대한 추가 수정입니다. 이제 비교가 캐스트와 공백 차이를 올바르게 처리합니다. 표현식 안의 연산 절에 대한 감지 로직을 추가하여 이러한 표현식의 비교를 건너뜁니다. 이 변경을 수용하기 위해 인덱스와 고유 제약 조건을 비교하는 로직이 방언 구현으로 옮겨져 더 큰 유연성을 갖게 되었습니다.

  참고: [#1321](https://github.com/sqlalchemy/alembic/issues/1321), [#1327](https://github.com/sqlalchemy/alembic/issues/1327), [#1356](https://github.com/sqlalchemy/alembic/issues/1356)

## 1.12.1

릴리스: October 26, 2023

### usecase

- **[usecase]**

  이제 Alembic은 방언 kwargs를 지원하는 Sequence와 Identity를 수용합니다. 이는 SQLAlchemy v2.1에 추가될 변경 사항입니다.

  참고: [#1304](https://github.com/sqlalchemy/alembic/issues/1304)

### bug

- **[bug] [autogenerate] [regression]**

  1.7.0에서 릴리스된 [#879](https://github.com/sqlalchemy/alembic/issues/879)로 인해 `Table`의 “.info” 딕셔너리가 자동 생성된 테이블 생성 문에 렌더링되지 않던 회귀를 수정했습니다. 이는 사용자 지정 테이블 생성 DDL 렌더링 체계에 유용할 수 있으므로 복원되었습니다.

  참고: [#1329](https://github.com/sqlalchemy/alembic/issues/1329)
- **[bug] [typing]**

  [`EnvironmentContext.configure.process_revision_directives`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure") 콜러블에 전달되는 타입이 `MigrationOperation` 기본 클래스가 아니라 [`MigrationScript`](api/operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript")임을 더 잘 나타내도록 타이핑을 개선했으며, 이를 보여 주기 위해 [Autogenerate로 빈 마이그레이션을 생성하지 않기](cookbook.md#cookbook-no-empty-migrations)의 예제에 타이핑을 추가했습니다.

  참고: [#1325](https://github.com/sqlalchemy/alembic/issues/1325)
- **[bug] [operations]**

  [`ExecuteSQLOp`](api/operations.md#alembic.operations.ops.ExecuteSQLOp "alembic.operations.ops.ExecuteSQLOp")가 “diff” 작업에 참여할 수 있도록 수정했습니다. 이 객체는 보통 리플렉션된 작업 스트림에 존재하지 않지만, 사용자 지정 훅이 이 구성 요소를 추가할 수 있으며 이때 올바른 `to_diff_tuple()` 메서드가 필요합니다. Sebastian Bayer님이 풀 리퀘스트를 제공했습니다.

  참고: [#1335](https://github.com/sqlalchemy/alembic/issues/1335)
- **[bug] [typing]**

  SQLAlchemy `Connection.execute()`에서 사용되는 것과 같은 `Executable` 타입을 올바르게 받도록 `op.execute()` 메서드를 개선했습니다. Mihail Milushev님이 풀 리퀘스트를 제공했습니다.

  참고: [#1058](https://github.com/sqlalchemy/alembic/issues/1058), [#1277](https://github.com/sqlalchemy/alembic/issues/1277)
- **[bug] [typing]**

  여러 명령 함수에서 revision 매개변수의 타이핑을 개선합니다.

  참고: [#930](https://github.com/sqlalchemy/alembic/issues/930)
- **[bug] [typing]**

  [`Operations.create_check_constraint()`](ops.md#alembic.operations.Operations.create_check_constraint "alembic.operations.Operations.create_check_constraint")의 [`Operations.create_check_constraint.condition`](ops.md#alembic.operations.Operations.create_check_constraint.params.condition "alembic.operations.Operations.create_check_constraint") 매개변수가 불리언 표현식을 받도록 올바르게 타입을 지정합니다.

  참고: [#1266](https://github.com/sqlalchemy/alembic/issues/1266)
- **[bug] [postgresql]**

  PG 인덱스 안의 표현식을 이중 괄호로 묶어야 하는, 즉 생성된 `text()` 구성 요소 안에 괄호 한 겹이 있어야 하는 자동 생성 렌더링 문제를 수정했습니다.

  참고: [#1322](https://github.com/sqlalchemy/alembic/issues/1322)

## 1.12.0

릴리스: August 31, 2023

### feature

- **[feature] [autogenerate]**

  Python 인터프리터를 거치지 않고 독립 실행형 도구를 코드에 대해 실행할 수 있게 하는 새 기능을 “코드 포매터” 기능에 추가했습니다. `exec` 실행기라고 하며, `ruff`와 같은 비 Python 도구를 사용할 수 있게 하여 기존 `console_scripts` 실행기를 보완합니다. Mihail Milushev님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [기본 후처리기 설정](autogenerate.md#post-write-hooks-config)

  참고: [#1275](https://github.com/sqlalchemy/alembic/issues/1275)

### usecase

- **[usecase] [autogenerate]**

  [`EnvironmentContext.configure.compare_type`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.compare_type "alembic.runtime.environment.EnvironmentContext.configure")의 기본값을 `True`로 변경합니다. 2020년에 릴리스된 버전 1.4에서 Alembic의 타입 자동 생성이 크게 개선되면서 타입 비교 기능이 이제 훨씬 더 신뢰할 수 있게 되었으므로, 이제 기본으로 활성화됩니다.

  참고: [#1248](https://github.com/sqlalchemy/alembic/issues/1248)

### bug

- **[bug] [operations]**

  PostgreSQL `ExcludeConstraint` 객체와 서드파티 방언에 존재할 수 있는 다른 제약 조건 유사 객체를 지원하도록 `op.drop_constraint()`에 지원을 추가했습니다. 이 경우 `type_` 매개변수는 `None`으로 해석됩니다. 자동 생성도 `type_`이 `None`일 때 이 명령의 렌더링에서 `type_` 매개변수를 제외하도록 개선되었습니다. David Hills님이 풀 리퀘스트를 제공했습니다.

  참고: [#1300](https://github.com/sqlalchemy/alembic/issues/1300)
- **[bug] [commands]**

  `alembic.ini`의 `revision_environment` 지시문이 `alembic merge` 명령에서 무시되어, 다른 구성 요소가 이 명령 안에서 `env.py`가 호출되는 것에 의존할 때 문제가 되던 것을 수정했습니다.

  참고: [#1299](https://github.com/sqlalchemy/alembic/issues/1299)
- **[bug] [autogenerate]**

  자동 생성된 마이그레이션에서 `ForeignKeyConstraint.match` 매개변수가 렌더링되지 않던 문제를 수정했습니다. Asib Kamalsada님이 풀 리퀘스트를 제공했습니다.

  참고: [#1302](https://github.com/sqlalchemy/alembic/issues/1302)

## 1.11.3

릴리스: August 16, 2023

### bug

- **[bug] [autogenerate] [postgresql]**

  잘못된 감지가 줄어들도록 PostgreSQL에서 표현식 기반 인덱스의 자동 생성 비교를 개선했습니다.

  참고: [#1270](https://github.com/sqlalchemy/alembic/issues/1270)
- **[bug] [autogenerate]**

  postgresql에서 `NULLS NOT DISTINCT` 감지가 인덱스나 고유 제약 조건의 변경을 계속 감지하던 문제를 수정했습니다.

  참고: [#1291](https://github.com/sqlalchemy/alembic/issues/1291)
- **[bug] [commands]**

  Python의 `ConfigParser.read()` 사용에 `encoding="locale"` 설정을 추가하여, 최근 추가된 Python 기능인 [**PEP 597**](https://peps.python.org/pep-0597/)에 명시된 `PYTHONWARNDEFAULTENCODING`을 사용할 때 경고가 발생하지 않도록 했습니다. 인코딩은 Python 3.10 이상에서 `"locale"` 문자열로 전달되며, 이는 여기서 이미 그러했듯이 시스템 수준 로캘을 사용해야 함을 나타냅니다. Kevin Kirsche님이 풀 리퀘스트를 제공했습니다.

  참고: [#1273](https://github.com/sqlalchemy/alembic/issues/1273)

## 1.11.2

릴리스: August 4, 2023

### feature

- **[feature] [operations]**

  인덱스 작업에 if_exists와 if_not_exists 매개변수를 추가했습니다. Max Adrian님이 풀 리퀘스트를 제공했습니다.

  참고: [#151](https://github.com/sqlalchemy/alembic/issues/151)

### usecase

- **[usecase] [typing]**

  기본 스크립트 mako 템플릿에 타이핑을 추가했습니다.

  참고: [#1253](https://github.com/sqlalchemy/alembic/issues/1253)
- **[usecase] [autogenerate]**

  PostgreSQL 방언의 `NULLS NOT DISTINCT`에 대한 지원을 자동 생성에 추가했습니다.

  참고: [#1248](https://github.com/sqlalchemy/alembic/issues/1248)

### bug

- **[bug]**

  쓰기 후(post write) 훅을 실행할 때 로깅되는 형식 문자열을 수정했습니다. Mathieu Défosse님이 풀 리퀘스트를 제공했습니다.

  참고: [#1261](https://github.com/sqlalchemy/alembic/issues/1261)

## 1.11.1

릴리스: May 17, 2023

### bug

- **[bug] [autogenerate] [regression]**

  Alembic 1.11.0은 주 릴리스로 간주되므로(Alembic은 semver를 사용하지 않으며 상위 프로젝트인 SQLAlchemy도 마찬가지입니다. 이는 문서에서 [명확히 설명되었습니다](front.md#versioning-scheme)), 변경 사항 [#1130](https://github.com/sqlalchemy/alembic/issues/1130)은 대부분의 작업의 호출 시그니처를 수정하여 모든 선택적 키워드 매개변수를 키워드 전용 인수로 간주하도록 했으며, 이는 항상 문서화되고 자동 생성에서 생성되어 온 방식과 일치합니다. 그러나 이 중 두 가지 변경은 더 정식적인 사용 중단 경고 없이는 문제가 될 수 있는 것으로 확인되었습니다. 하나는 2014년에 릴리스된 버전 0.6.3 이전에 자동 생성에서 위치 인수로 생성되던 [`Operations.drop_index()`](ops.md#alembic.operations.Operations.drop_index "alembic.operations.Operations.drop_index")의 `table_name` 매개변수이고, 다른 하나는 배치 문서의 한 예제에서 위치 인수로 문서화되었던 [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") 및 [`BatchOperations.drop_constraint()`](ops.md#alembic.operations.BatchOperations.drop_constraint "alembic.operations.BatchOperations.drop_constraint")의 `type_`입니다.

  이 두 시그니처는 해당 매개변수를 위치 인수로 전달할 수 있도록 복원되었습니다. 향후 변경에서는 이 인수들에 대한 정식 사용 중단 경로(경고 포함)가 포함되며, 이후의 “Significant Minor” 릴리스에서 다시 키워드 전용이 됩니다.

  참고: [#1243](https://github.com/sqlalchemy/alembic/issues/1243), [#1245](https://github.com/sqlalchemy/alembic/issues/1245)
- **[bug] [typing]**

  [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")과 기타 제네릭 SQLAlchemy 클래스의 타이핑 사용을 수정했습니다.

  참고: [#1246](https://github.com/sqlalchemy/alembic/issues/1246)
- **[bug] [regression] [typing]**

  불변인 `Mapping[str, str]`로 변경되었던 [`Config.get_section()`](api/config.md#alembic.config.Config.get_section "alembic.config.Config.get_section")의 출력 타입을, `Dict[str, str]`을 가능한 반환 타입으로 포함하도록 복원했습니다. 섹션이 반환되고 기본값이 사용되지 않는 경우에는 가변 딕셔너리가 반환됩니다.

  참고: [#1244](https://github.com/sqlalchemy/alembic/issues/1244)

## 1.11.0

릴리스: May 15, 2023

### usecase

- **[usecase] [commands]**

  `-q/--quiet` 옵션을 사용하는 조용한 모드 옵션을 명령줄에 추가했습니다. 이 플래그는 alembic이 표준 출력에 아무것도 로깅하지 않게 합니다.

  참고: [#1109](https://github.com/sqlalchemy/alembic/issues/1109)
- **[usecase] [asyncio]**

  비동기 방언을 사용하여 alembic을 실행할 때 `upgrade`나 `downgrade` 마이그레이션 함수에서 비동기 함수를 실행할 수 있도록 작업 모듈에 `AbstractOperations.run_async()`를 추가했습니다. 이 함수는 마이그레이션 컨텍스트에서 사용되는 트랜잭션을 공유하는 [`AsyncConnection`](https://docs.sqlalchemy.org/en/21/orm/extensions/asyncio/#sqlalchemy.ext.asyncio.AsyncConnection "(SQLAlchemy v2.1에서)")을 첫 번째 인수로 받습니다.

  참고: [#1231](https://github.com/sqlalchemy/alembic/issues/1231)

### bug

- **[bug] [batch]**

  오래된 1.x SQLAlchemy 버전, 즉 `Computed` 구성 요소가 도입된 SQLAlchemy 1.3.11 이전 버전을 사용할 때를 위해 `Computed`와 `Identity`에 대한 자리 표시자 클래스를 추가했습니다. 이전에는 이들이 None으로 설정되었지만, “배치 모드” 내의 코드 경로처럼 `isinstance()`를 사용하는 특정 코드 경로에서 문제가 발생할 수 있었습니다.

  참고: [#1237](https://github.com/sqlalchemy/alembic/issues/1237)
- **[bug] [batch]**

  이전에 무시되던 `insert_before`와 `insert_after` 인수를 `batch_alter_column`에서 올바르게 전달

  참고: [#1221](https://github.com/sqlalchemy/alembic/issues/1221)
- **[bug] [postgresql]**

  sqlalchemy 함수가 포함된 PostgreSQL `ExcludeConstraint`의 자동 생성 문제를 수정합니다. 이전에는 함수 텍스트가 `text()`로 감싸지지 않고 일반 문자열로 렌더링되었습니다.

  참고: [#1230](https://github.com/sqlalchemy/alembic/issues/1230)
- **[bug] [mysql] [regression]**

  버전 1.10.0에서 릴리스된 [#1166](https://github.com/sqlalchemy/alembic/issues/1166)으로 인해 여러 열이 있는 MySQL 고유 제약 조건이 자동 생성에서 올바르게 비교되지 않던 회귀를 수정했습니다. 원인은 MySQL에서는 공유 구성 요소인 고유 제약 조건과 인덱스의 정렬 규칙이 서로 달랐던 것입니다.

  참고: [#1240](https://github.com/sqlalchemy/alembic/issues/1240)
- **[bug] [typing]**

  [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 클래스와 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")에서 얻는 [`BatchOperations`](ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 클래스에 대해서도 스텁 메서드 정의를 추가하도록 스텁 생성기 스크립트를 갱신했습니다. 이 변경의 일부로, [`BatchOperations`](ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations")는 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations")와 다른 메서드 시그니처를 작업에 사용하므로 타입을 올바르게 지정하기 위해 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations")와 [`BatchOperations`](ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations")의 클래스 계층이 공통 기본 클래스 [`AbstractOperations`](ops.md#alembic.operations.AbstractOperations "alembic.operations.AbstractOperations") 위로 재배치되었습니다.

  참고: [#1093](https://github.com/sqlalchemy/alembic/issues/1093)
- **[bug] [typing]**

  대부분 `None`을 반환하는데도 많은 경우 `Optional[Table]`을 잘못 참조하던 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations")의 반환 시그니처를 바로잡았습니다.
- **[bug] [autogenerate]**

  사용자 정의 메타데이터의 “서버 기본값”을 비교하는 자동 생성 구현을 수정하여, 필요에 따른 방언별 루틴 안을 제외하고는 서버가 보고한 기본값과 비교하기 전에 값에 따옴표를 적용하지 않도록 했습니다. 이 변경은 [`EnvironmentContext.configure.compare_server_default`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.compare_server_default "alembic.runtime.environment.EnvironmentContext.configure") 훅과, alembic impl에서 사용자 지정 `compare_server_default` 훅을 구현하는 서드파티 방언에 전달되는 서버 기본값의 형식에 영향을 주어, 추가 따옴표 없이 “있는 그대로” 전달됩니다. 이 따옴표에 의존하는 사용자 지정 구현은 관찰된 형식에 따라 접근 방식을 조정해야 합니다.

  참고: [#1178](https://github.com/sqlalchemy/alembic/issues/1178)
- **[bug] [api] [autogenerate]**

  [`autogenerate.render_python_code()`](api/autogenerate.md#alembic.autogenerate.render_python_code "alembic.autogenerate.render_python_code") 함수가 `user_module_prefix` 변수의 기본값을 제공하지 않아, 자동 생성 구조에 사용자 정의 타입이 포함되면 `NoneType` 오류가 발생하던 문제를 수정했습니다. 이 값을 설정할 수 있고 기본값이 `None`이 되도록 새 매개변수 [`autogenerate.render_python_code.user_module_prefix`](api/autogenerate.md#alembic.autogenerate.render_python_code.params.user_module_prefix "alembic.autogenerate.render_python_code")를 추가했습니다. tangkikodo님이 풀 리퀘스트를 제공했습니다.

  참고: [#1235](https://github.com/sqlalchemy/alembic/issues/1235)

### misc

- **[change] [py3k]**

  이제 Alembic 작업의 인수 시그니처는 [`Operations.create_table.schema`](ops.md#alembic.operations.Operations.create_table.params.schema "alembic.operations.Operations.create_table"), [`Operations.add_column.type_`](ops.md#alembic.operations.Operations.add_column.params.type_ "alembic.operations.Operations.add_column") 등의 키워드 전용 인수를 위치가 아닌 키워드로 전달하도록 강제합니다.

  참고: [#1130](https://github.com/sqlalchemy/alembic/issues/1130)
- **[misc]**

  docstring 안의 코드 조각이 `black` 코드 포매팅을 사용하도록 갱신합니다. James Addison님이 풀 리퀘스트를 제공했습니다.

  참고: [#1220](https://github.com/sqlalchemy/alembic/issues/1220)

## 1.10.4

릴리스: April 24, 2023

### feature

- **[feature] [autogenerate] [postgresql]**

  `ASC`나 `NULLS FIRST`와 같은 SQL 정렬 옵션이 포함된 PostgreSQL 인덱스의 자동 생성 비교에 대한 지원을 추가했습니다. 정렬 옵션은 `asc()`나 `nulls_first()` 같은 sqlalchemy 수정자 함수 또는 동등한 메서드를 사용하여 정의한 경우에만 올바르게 감지됩니다. `postgresql_ops` 딕셔너리 안에 정렬 옵션을 전달하는 것은 지원되지 않습니다.

  참고: [#1213](https://github.com/sqlalchemy/alembic/issues/1213)

### bug

- **[bug] [operations]**

  `op.create_foreign_key()`와 같은 지시문을 사용하여 양쪽에 같은 열이 존재하는(예: 복합 외래 키 안에서) 자기 참조 제약 조건을 단일 테이블에 생성하면, 중복 열이 테이블에 추가되고 있음을 나타내는 오류가 SQLAlchemy 2.0에서, 경고가 SQLAlchemy 1.4에서 발생하던 문제를 수정했습니다.

  참고: [#1215](https://github.com/sqlalchemy/alembic/issues/1215)

## 1.10.3

릴리스: April 5, 2023

### bug

- **[bug] [typing]**

  `Function`과 [`MigrationContext.begin_transaction()`](api/runtime.md#alembic.runtime.migration.MigrationContext.begin_transaction "alembic.runtime.migration.MigrationContext.begin_transaction")의 조합과 관련된 문제를 포함하여 pyright에서 관찰된 다양한 타이핑 문제를 수정했습니다.

  참고: [#1191](https://github.com/sqlalchemy/alembic/issues/1191), [#1201](https://github.com/sqlalchemy/alembic/issues/1201)
- **[bug] [autogenerate]**

  함수 기반 인덱스를 제거한 후 자동 생성을 실행하면 alembic이 발생시키던 오류를 수정했습니다.

  참고: [#1212](https://github.com/sqlalchemy/alembic/issues/1212)

## 1.10.2

릴리스: March 8, 2023

### bug

- **[bug] [ops]**

  누락된 심볼 때문에 1.3.24 이전의 오래된 SQLAlchemy 1.3 버전에서 Alembic이 실행되지 않던 회귀를 수정했습니다. 오래된 1.3 버전을 위한 우회 방법이 적용되었습니다.

  참고: [#1196](https://github.com/sqlalchemy/alembic/issues/1196)

## 1.10.1

릴리스: March 6, 2023

### bug

- **[bug] [postgresql]**

  `literal_column()`을 사용한 제약 조건 요소를 자동 생성에서 렌더링할 수 없던 PostgreSQL `ExcludeConstraint` 관련 문제를 수정했습니다. 또한 SQLAlchemy 2.0.5 이상을 사용하면 자동 생성 렌더링을 위해 PostgreSQL `ExcludeConstraint` 객체 안에서 `text()` 구성 요소도 지원됩니다. Jan Katins님이 풀 리퀘스트를 제공했습니다.

  참고: [#1184](https://github.com/sqlalchemy/alembic/issues/1184)
- **[bug] [batch] [regression]**

  배치 모드를 사용할 때 `Constraint` 객체에 갑자기 None이 아닌 name 필드가 요구되던 1.10.0의 회귀를 수정했습니다. 이는 이전에는 요구 사항이 아니었습니다.

  참고: [#1195](https://github.com/sqlalchemy/alembic/issues/1195)

## 1.10.0

릴리스: March 5, 2023

### feature

- **[feature] [revisioning]**

  이제 alembic.ini에 `recursive_version_locations = true`를 지정하여 특정 리비전 디렉터리의 리비전 파일을 재귀적으로 순회하는 것이 지원됩니다. ostr00000님이 풀 리퀘스트를 제공했습니다.

  참고: [#760](https://github.com/sqlalchemy/alembic/issues/760)

### usecase

- **[usecase] [autogenerate] [postgresql]**

  SQLAlchemy 2.0을 사용할 때 SQL 표현식이 포함된 PostgreSQL 인덱스의 자동 생성 비교에 대한 지원을 추가했습니다. 새 기능이 사용될 때는 이러한 인덱스를 건너뛰었다는 이전 경고가 제거됩니다. 2.0 시리즈 이전의 SQLAlchemy 버전을 사용할 때는 계속해서 경고와 함께 인덱스를 건너뜁니다.

### bug

- **[bug] [autogenerate]**

  자동 생성 변경 감지가 열은 같지만 순서가 다른 인덱스를 같은 것으로 간주하던 인덱스 감지 문제를 수정했습니다. 일반적으로 이러한 인덱스는 데이터베이스가 사용하는 방식에서 동등하지 않습니다.

  참고: [#1166](https://github.com/sqlalchemy/alembic/issues/1166)
- **[bug] [autogenerate] [sqlite]**

  SQL 표현식이 포함된 SQLite 인덱스가 올바르게 비교되지 않아 자동 생성에서 거짓 양성이 발생하던 문제를 수정했습니다. 이제 이러한 인덱스는 경고를 발생시키며 건너뜁니다. 이는 SQLAlchemy 1.x 설치를 사용할 때 PostgreSQL의 표현식 기반 인덱스를 건너뛰고 경고를 발생시키는 것과 같은 방식입니다. PostgreSQL 표현식 기반 인덱스는 이제 구현되었지만, SQLite 표현식 기반 인덱스의 리플렉션은 SQLAlchemy 2.0에서도 아직 지원되지 않는다는 점에 유의하세요.

  참고: [#1165](https://github.com/sqlalchemy/alembic/issues/1165)
- **[bug] [mssql]**

  SQL Server에서 `mssql_drop_default=True`, `mssql_drop_check=True` 또는 `mssql_drop_foreign_key=True`를 지정하면서 열을 삭제할 때 제약 조건 이름을 올바르게 이스케이프합니다.

  참고: [#1187](https://github.com/sqlalchemy/alembic/issues/1187)

## 1.9.4

릴리스: February 16, 2023

### bug

- **[bug] [mssql]**

  자동 생성에서 SQL Server 서버 기본값 비교에 대한 지속적인 수정입니다. SQL Server가 함수 기반 서버 기본값을 보고할 때 SQL 함수 인수 사이의 공백을 합치는 것과 인수 안에 임의로 괄호를 추가하는 것에 맞춰 조정합니다. 이제 비교할 두 기본값 문자열에서 모든 공백, 괄호, 따옴표 문자를 제거하여 더 적극적으로 접근합니다.

  참고: [#1177](https://github.com/sqlalchemy/alembic/issues/1177)
- **[bug] [postgresql]**

  `text("substring('name', 1, 3)")`와 같이 `text()` 구성 요소로 전달된 SQL 표현식을 처리하도록 PostgreSQL 서버 기본값 비교를 수정했습니다. 이전에는 서버 기반 비교를 실행하려 할 때 오류가 발생했습니다.
- **[bug] [autogenerate]**

  서버 기본값 비교 과정에서 “server_default” 렌더러가 잘못 사용되던 [`EnvironmentContext.configure.render_item`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.render_item "alembic.runtime.environment.EnvironmentContext.configure") 콜러블의 오용을 제거했습니다. 이 과정은 Python 코드가 아니라 SQL 표현식을 대상으로 동작합니다.

  참고: [#1180](https://github.com/sqlalchemy/alembic/issues/1180)
- **[bug] [commands]**

  [`merge()`](api/commands.md#alembic.command.merge "alembic.command.merge") 명령을 프로그래밍 방식으로 실행할 때 템플릿 컨텍스트에 전달되는 “config” 객체가 올바르게 채워지지 않던, 1.7.0에서 도입된 회귀를 수정했습니다. Brendan Gann님이 풀 리퀘스트를 제공했습니다.

## 1.9.3

릴리스: February 7, 2023

### bug

- **[bug] [autogenerate]**

  SQLAlchemy 2.0의 variant 버전을 사용하는 경우, `.with_variant()` 메서드를 이어서 사용한 사용자 정의 타입이 렌더링되지 않던 문제를 수정했습니다.

  참고: [#1167](https://github.com/sqlalchemy/alembic/issues/1167)

## 1.9.2

릴리스: January 14, 2023

### bug

- **[bug] [typing]**

  [`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument")의 타이핑 정의를 수정했습니다.

  이제 [`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument")와 같은 오버로드된 프록시 메서드에 대해 타이핑 스텁이 생성됩니다.

  참고: [#1146](https://github.com/sqlalchemy/alembic/issues/1146), [#1147](https://github.com/sqlalchemy/alembic/issues/1147)
- **[bug] [autogenerate]**

  서버 기본값에 적용된 문자열 변환으로 인해 `(getdate())`와 같은 표현식이 SQL Server 등에서 더 이상 동등한 것으로 비교되지 않던, [#1145](https://github.com/sqlalchemy/alembic/issues/1145)로 인한 회귀를 수정했습니다.

  참고: [#1152](https://github.com/sqlalchemy/alembic/issues/1152)

## 1.9.1

릴리스: December 23, 2022

### bug

- **[bug] [autogenerate]**

  내용을 비교할 때 값이 잘못 렌더링되어, 백슬래시가 포함된 문자열 기본값에 대해 서버 기본값 비교가 동작하지 않던 문제를 수정했습니다.

  참고: [#1145](https://github.com/sqlalchemy/alembic/issues/1145)
- **[bug] [oracle]**

  Oracle 백엔드에 대한 기본적인 서버 기본값 비교를 구현했습니다. 이전에는 Oracle이 리플렉션된 기본값의 형식을 지정하는 방식 때문에 일치가 전혀 발생하지 않았습니다.
- **[bug] [sqlite]**

  리플렉션된 쪽과 로컬 메타데이터 쪽 모두에서 괄호로 감싸였거나 감싸이지 않은 기본값을 더 잘 처리하도록 SQLite의 서버 기본값 비교 구현을 조정했습니다.
- **[bug] [mssql]**

  리플렉션된 쪽과 로컬 메타데이터 쪽 모두에서 괄호로 감싸였거나 감싸이지 않은 기본값을 더 잘 처리하도록 SQL Server의 서버 기본값 비교 구현을 조정했습니다.

## 1.9.0

릴리스: December 15, 2022

### feature

- **[feature] [commands]**

  새로운 Alembic 명령 `alembic check`를 추가했습니다. 이 명령은 널리 요청되던 기능으로, 현재 데이터베이스와 자동 생성에 현재 설정된 `MetaData` 사이의 “자동 생성” 비교를 실행하고, 현재 자동 생성 설정을 기준으로 둘이 일치하지 않으면 오류 코드를 반환합니다. Nathan Louie님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [Alembic Check를 실행하여 새 업그레이드 작업이 있는지 확인하기](autogenerate.md#alembic-check)

  참고: [#724](https://github.com/sqlalchemy/alembic/issues/724)

### bug

- **[bug] [tests]**

  tox 4.0 시리즈에서 “passenv”의 형식이 변경되어 tox가 올바르게 동작하지 않고, 특히 tox 4.0.6부터 오류를 발생시키던 tox.ini 파일의 문제를 수정했습니다.
- **[bug] [typing]**

  [`revision.process_revision_directives`](api/commands.md#alembic.command.revision.params.process_revision_directives "alembic.command.revision")의 타입이 완전히 지정되지 않았던 타이핑 문제를 수정했습니다. 또한 [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")에 대한 모든 `Callable` 및 `Dict` 인수가 타이핑 선언에 매개변수를 포함하도록 했습니다.

  추가로 Mypy 0.990을 준수하도록 코드베이스를 갱신했습니다.

  참고: [#1110](https://github.com/sqlalchemy/alembic/issues/1110)

## 1.8.1

릴리스: July 13, 2022

### bug

- **[bug] [sqlite]**

  [`Operations.rename_table()`](ops.md#alembic.operations.Operations.rename_table "alembic.operations.Operations.rename_table")의 SQLite 구현이 이전 테이블 이름과 새 테이블 이름 모두에 명시적인 스키마 이름을 렌더링하던 버그를 수정했습니다. 이는 표준 ALTER 구문이지만, 스키마 간 이름 변경을 지원하지 않는 SQLite의 구문에서는 허용되지 않습니다. 특히 이 구문 문제로 인해, 연결(attach)된 데이터베이스(SQLAlchemy에서는 “스키마”로 취급)를 사용하는 SQLite 데이터베이스에서 배치 모드가 동작하지 않았습니다.

  참고: [#1065](https://github.com/sqlalchemy/alembic/issues/1065)
- **[bug] [batch]**

  고정된 `Table` 객체를 제공하지 않고 SQLite를 대상으로 실행하는 경우처럼 작업에 테이블 리플렉션이 필요한데 `--sql` 모드에서 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")을 사용하는 상황에 대해 오류를 발생시키도록 했습니다. 이전에는 작업이 내부 오류로 실패했습니다. 데이터베이스에 연결하지 않고 “이동 및 복사(move and copy)” 배치 작업을 SQL 스크립트로 얻으려면, 리플렉션을 건너뛸 수 있도록 [`Operations.batch_alter_table.copy_from`](ops.md#alembic.operations.Operations.batch_alter_table.params.copy_from "alembic.operations.Operations.batch_alter_table") 매개변수에 `Table` 객체를 전달해야 합니다.

  참고: [#1021](https://github.com/sqlalchemy/alembic/issues/1021)

## 1.8.0

릴리스: May 31, 2022

### changed

- **[changed] [installation]**

  Alembic 1.8은 이제 Python 3.7 이상을 지원합니다.

  참고: [#1025](https://github.com/sqlalchemy/alembic/issues/1025)
- **[changed] [environment]**

  ”Pylons” 환경 템플릿이 Alembic 1.8부터 제거되었습니다. 이 템플릿은 오래전에 Pyramid로 대체된, Pyramid 이전의 매우 오래된 Pylons 웹 프레임워크를 기반으로 했습니다.

  참고: [#987](https://github.com/sqlalchemy/alembic/issues/987)

### feature

- **[feature] [typing]**

  마이그레이션 템플릿의 `env.py`와 리비전 템플릿 파일에 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 어노테이션이 추가되었습니다. Nikita Sobolev님이 풀 리퀘스트를 제공했습니다.

  참고: [#764](https://github.com/sqlalchemy/alembic/issues/764)

### usecase

- **[usecase] [operations]**

  이제 `op.drop_table()` 작업 지시문은 테이블 수준에서 `before_drop()`과 `after_drop()` DDL 이벤트 훅을 트리거합니다. 이는 `op.create_table()` 지시문이 `before_create()`와 `after_create()` 훅을 트리거하는 방식과 비슷합니다. `op.drop_table()`은 테이블 이름과 선택적인 스키마 이름만 받으므로, 이벤트가 받는 `Table` 객체에는 테이블 이름과 스키마 이름 이외의 정보가 없다는 점에 유의하세요.

  참고: [#1037](https://github.com/sqlalchemy/alembic/issues/1037)
- **[usecase] [commands]**

  `file_template` 옵션에 새 토큰 `epoch`를 추가했습니다. 이 토큰은 `int(create_date.timestamp())`로 결정되는 정수 epoch로 채워집니다. Caio Carvalho님이 풀 리퀘스트를 제공했습니다.

  참고: [#1027](https://github.com/sqlalchemy/alembic/issues/1027)

### bug

- **[bug] [revisioning]**

  리비전 간의 상호 의존성으로 인해 사실상 단일 헤드를 가진 여러 브랜치가 있는 경우, 상대 리비전을 사용한 다운그레이드가 실패하던 문제를 수정했습니다.

  참고: [#1026](https://github.com/sqlalchemy/alembic/issues/1026)
- **[bug] [batch]**

  배치 모드에서 열 이름을 변경하는 경우 CREATE INDEX가 새 열 이름을 사용하지 않던 문제를 수정했습니다.

  참고: [#1034](https://github.com/sqlalchemy/alembic/issues/1034)

## 1.7.7

릴리스: March 14, 2022

### bug

- **[bug] [operations]**

  [`Operations.create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table")을 문자열 표현식이 아니라 테이블에 바인딩된 `Column` 객체를 참조하는 `CheckConstraint`와 함께 사용하면, 제약 조건이 상위 테이블에 여러 번 추가될 수 있어 잘못된 DDL 시퀀스가 만들어지던 문제를 수정했습니다. Nicolas CANIART님이 풀 리퀘스트를 제공했습니다.

  참고: [#1004](https://github.com/sqlalchemy/alembic/issues/1004)
- **[bug] [environment]**

  마이그레이션 실행을 위한 Python 로깅을 설정하는 데 사용되는 `env.py` 템플릿의 `logging.fileConfig()` 줄은 이제 [`Config.config_file_name`](api/config.md#alembic.config.Config.config_file_name "alembic.config.Config.config_file_name")이 `None`이 아닌 경우에만 실행됩니다. 그렇지 않으면 기본 로깅 구성이 없으므로 이 줄을 건너뜁니다.

  참고: [#986](https://github.com/sqlalchemy/alembic/issues/986)
- **[bug] [mssql]**

  [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column") 작업이 “NOT NULL”을 지정하지 않은 ALTER COLUMN 문을 내보내 “NOT NULL” 열을 “NULL”로 변경하던 버그를 수정했습니다. (“NOT NULL”이 없으면 T-SQL은 암묵적으로 “NULL”을 가정했습니다.) [`Operations.alter_column.type`](ops.md#alembic.operations.Operations.alter_column.params.type "alembic.operations.Operations.alter_column")을 지정하는 [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column") 작업은, 내보내는 DDL에 “NULL”과 “NOT NULL” 중 무엇을 포함해야 하는지 Alembic에 알리기 위해 [`Operations.alter_column.nullable`](ops.md#alembic.operations.Operations.alter_column.params.nullable "alembic.operations.Operations.alter_column") 또는 [`Operations.alter_column.existing_nullable`](ops.md#alembic.operations.Operations.alter_column.params.existing_nullable "alembic.operations.Operations.alter_column")도 지정해야 합니다. 이제 이 상황에서 이것이 누락되면 경고가 발생합니다.

  참고: [#977](https://github.com/sqlalchemy/alembic/issues/977)

## 1.7.6

릴리스: February 1, 2022

### usecase

- **[usecase] [commands]**

  대상 데이터베이스에 Alembic 버전 테이블이 존재하도록 보장하되 그 내용은 변경하지 않는 새 명령 `alembic ensure_version`을 추가합니다. Kai Mueller님이 풀 리퀘스트를 제공했습니다.

  참고: [#964](https://github.com/sqlalchemy/alembic/issues/964)

### bug

- **[bug] [batch] [regression]**

  배치 모드에서 `with_variant()` 데이터 타입을 `op.alter_column()`의 `existing_type` 옵션과 함께 사용하면 내부 예외가 발생하던 회귀를 수정했습니다.

  참고: [#982](https://github.com/sqlalchemy/alembic/issues/982)
- **[bug] [autogenerate]**

  ”variant” 데이터 타입의 아키텍처가 변경될 SQLAlchemy 2.0에 대비하여 SQLAlchemy “variant” 타입을 인식하고 렌더링하는 지원을 구현했습니다.
- **[bug] [autogenerate] [mysql]**

  자동 생성이 JSON / LONGTEXT 간의 변환을 수용하도록 MySQL impl에 규칙을 추가하여, 서버에서 온 LONGTEXT를 모델의 기존 JSON과 동등하게 취급합니다.

  참고: [#968](https://github.com/sqlalchemy/alembic/issues/968)

### misc

- **[mssql]**

  MSSQL에서 제약 조건을 삭제할 때 SQLAlchemy가 발생시키던 문 캐싱 관련 경고를 제거했습니다.

## 1.7.5

릴리스: November 11, 2021

### bug

- **[bug] [tests]**

  SQLAlchemy 1.4.27부터 발생하는 오류 메시지 변경을 수용하도록 테스트 스위트를 조정했습니다.

## 1.7.4

릴리스: October 6, 2021

### bug

- **[bug] [regression]**

  3.9보다 낮은 python 버전에서 쓰기 후(post write) 훅을 사용할 수 없게 하던 회귀를 수정했습니다

  참고: [#934](https://github.com/sqlalchemy/alembic/issues/934)
- **[bug] [environment]**

  2.0 future 모드를 사용하는 SQLAlchemy 엔진을 사용할 때 [`MigrationContext.autocommit_block()`](api/runtime.md#alembic.runtime.migration.MigrationContext.autocommit_block "alembic.runtime.migration.MigrationContext.autocommit_block") 기능이 동작하지 않던 문제를 수정했습니다.

  참고: [#944](https://github.com/sqlalchemy/alembic/issues/944)

## 1.7.3

릴리스: September 17, 2021

### bug

- **[bug] [mypy]**

  `create_primary_key()`, `create_foreign_key()` 작업의 “constraint_name” 인수에 대한 타입 어노테이션을 수정했습니다. TilmanK님이 풀 리퀘스트를 제공했습니다.

  참고: [#914](https://github.com/sqlalchemy/alembic/issues/914)

## 1.7.2

릴리스: September 17, 2021

### bug

- **[bug] [typing]**

  컨텍스트 스텁에 누락된 어트리뷰트를 추가했습니다.

  참고: [#900](https://github.com/sqlalchemy/alembic/issues/900)
- **[bug] [mypy]**

  일부 mypy 버전에서 단언 오류를 유발하던 .pyi 파일 중 하나의 임포트를 수정했습니다.

  참고: [#897](https://github.com/sqlalchemy/alembic/issues/897)
- **[bug] [ops] [regression]**

  등록 과정이 생성된 코드에 대해 `exec()`를 실행하는데, 1.7 시리즈부터 이 코드에 pep-484 어노테이션이 포함되어 최종 사용자 코드의 경우 exec 시점에 이름 해석 오류가 발생함으로써 사용자 지정 op의 등록이 실패하기 쉽던 문제를 수정했습니다. `exec()`가 진행될 수 있도록 어노테이션을 전방 참조로 렌더링하게 해당 로직이 변경되었습니다.

  참고: [#920](https://github.com/sqlalchemy/alembic/issues/920)

## 1.7.1

릴리스: August 30, 2021

### bug

- **[bug] [installation]**

  휠을 빌드할 때 Python 2를 대상으로 하지 않도록 setup.cfg의 “universal wheel” 지시문을 바로잡았습니다. 1.7.0의 PyPi 파일 인덱스는 수동으로 바로잡았습니다. layday님이 풀 리퀘스트를 제공했습니다.

  참고: [#893](https://github.com/sqlalchemy/alembic/issues/893)
- **[bug] [pep484]**

  생성된 .pyi 파일에서 `Optional` 인수의 기본값이 누락되어 mypy가 이를 필수로 간주하던 문제를 수정했습니다.

  참고: [#895](https://github.com/sqlalchemy/alembic/issues/895)
- **[bug] [batch] [regression]**

  [#883](https://github.com/sqlalchemy/alembic/issues/883)으로 인한 배치 모드의 회귀를 수정했습니다. 이 변경의 일부로 추가된 조건부 로직이 잘못 적용되어, 배치의 “auto” 모드가 `add_column()` 지시문을 만난 이후의 추가 마이그레이션 지시문을 수용하지 못했고, 그 결과 고유 제약 조건처럼 SQLite에서 “recreate” 모드가 필요한 경우에도 이 모드가 사용되지 않았습니다.

  참고: [#896](https://github.com/sqlalchemy/alembic/issues/896)

## 1.7.0

릴리스: August 30, 2021

### changed

- **[changed] [installation]**

  Alembic 1.7은 이제 Python 3.6 이상을 지원합니다. Python 2.7을 포함한 이전 버전에 대한 지원은 중단되었습니다.
- **[changed] [installation]**

  `python-dateutil` 라이브러리를 선택적 의존성으로 만듭니다. 이 라이브러리는 Alembic 구성에서 `timezone` 옵션을 사용하는 경우에만 필요합니다. 이를 설치하기 위해 `tz`라는 이름의 extra 요구 사항을 `pip install alembic[tz]`로 사용할 수 있습니다.

  참고: [#674](https://github.com/sqlalchemy/alembic/issues/674)
- **[changed] [installation]**

  `setuptools`의 일부인 `pkg_resources`에 대한 의존성이 제거되어, 더 이상 `setuptools`에 대한 런타임 의존성이 없습니다. 이 기능은 `importlib.metadata`와 `importlib.resources`로 대체되었습니다. 둘 다 Python 표준 라이브러리의 일부이거나, pypy 의존성을 통해 Python 버전 < 3.8에서는 `importlib-metadata`로, Python 버전 < 3.9에서는 `importlib-resources`로 제공됩니다(importlib.resources는 Python 3.7에 추가되었지만 3.9까지는 “files” API를 포함하지 않았습니다).

  참고: [#885](https://github.com/sqlalchemy/alembic/issues/885)

### feature

- **[feature] [environment]**

  공백이 포함된 경로를 처리하도록 `version_locations` 파싱을 개선합니다. 새 구성 옵션 `version_path_separator`는 `version_locations` 문자열을 분할할 때 사용할 문자를 지정합니다. 새 구성의 기본값은 `version_path_separator = os`이며, 이는 `os.pathsep`(예: 윈도우에서는 `;`)을 사용합니다.

  참고: [#842](https://github.com/sqlalchemy/alembic/issues/842)
- **[feature] [tests]**

  서드파티 방언 개발자가 백엔드 데이터베이스 작업을 시험하도록 특별히 선별된 Alembic 테스트 모음에 대해 자신의 코드를 테스트할 수 있도록, SQLAlchemy의 것과 비슷한 “테스트 스위트”를 만들었습니다. 릴리스 시점에 호환성 확인을 위해 Alembic 테스트 스위트를 채택한 서드파티 방언으로는 [CockroachDB](https://pypi.org/project/sqlalchemy-cockroachdb/)와 [SAP ASE (Sybase)](https://pypi.org/project/sqlalchemy-sybase/)가 있습니다.

  참고: [#855](https://github.com/sqlalchemy/alembic/issues/855)
- **[feature] [general]**

  라이브러리 전반에 pep-484 타입 어노테이션이 추가되었습니다. 또한 “동적으로” 생성되는 Alembic 모듈인 `alembic.op`와 `alembic.config`에 대해 완전한 함수 시그니처와 docstring을 포함하는 스텁 .pyi 파일이 추가되어, 이 네임스페이스의 함수들이 IDE 지원(vscode, pycharm 등)과 Mypy 같은 타이핑 도구 지원을 모두 받게 됩니다. 파일 자체는 소스 트리 안의 원본 함수로부터 정적으로 생성됩니다.

### usecase

- **[usecase] [batch]**

  이제 배치 모드에서 이름 있는 CHECK 제약 조건이 지원되며, 이름이 지정되어 있다면 자동으로 재생성된 테이블의 일부가 됩니다. `op.drop_constraint()`를 사용하여 명시적으로 삭제할 수도 있습니다. “이름 없는” CHECK 제약 조건은 `Boolean` 및 `Enum` 데이터 타입이 생성하는 CHECK 제약 조건과 구별할 수 없으므로 여전히 건너뜁니다.

  이 변경으로 인해 연관된 이름 있는 체크 제약 조건이 있는 열을 삭제하거나 이름을 변경하는 마이그레이션을 조정해야 할 수 있다는 점에 유의하세요. 해당 제약 조건에 연관된 열이 더 이상 존재하지 않게 되므로, 그 이름 있는 제약 조건에 대한 `op.drop_constraint()` 지시문을 추가해야 합니다. `Boolean` 및 `Enum` 데이터 타입의 경우 `BatchOperations.drop_constraint`에 `existing_type` 키워드도 전달할 수 있습니다.

  더 보기

  [Boolean, Enum과 그 밖의 암묵적 CHECK 데이터 타입의 타입 변경하기](batch.md#batch-schematype-constraints)

  [CHECK 제약 조건 포함하기](batch.md#batch-check-constraints)

  참고: [#884](https://github.com/sqlalchemy/alembic/issues/884)

### bug

- **[bug] [operations]**

  [#803](https://github.com/sqlalchemy/alembic/issues/803)으로 인해 [`DropTableOp`](api/operations.md#alembic.operations.ops.DropTableOp "alembic.operations.ops.DropTableOp") 클래스 안에서 `Table`의 `.info`와 `.comment` 어트리뷰트가 유실되어, 이를 [`CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp")로 “역전”하면 이 요소들이 없어지던 회귀를 수정했습니다. Nicolas CANIART님이 풀 리퀘스트를 제공했습니다.

  참고: [#879](https://github.com/sqlalchemy/alembic/issues/879)
- **[bug] [batch] [sqlite]**

  이제 배치 “auto” 모드는 SQLite에서 `add_column()` 작업이 사용되고 열 자체가 ADD COLUMN이 허용되지 않는 SQLite의 기준에 해당하면 “recreate”를 선택합니다. 여기서는 함수형 또는 괄호로 묶인 SQL 표현식이나 `Computed`(즉 생성된) 열이 이에 해당합니다.

  참고: [#883](https://github.com/sqlalchemy/alembic/issues/883)
- **[bug] [commands]**

  외부 의존성이 필요하지 않도록 `python-editor` 의존성을 작은 내부 함수로 다시 구현했습니다.

  참고: [#856](https://github.com/sqlalchemy/alembic/issues/856)
- **[bug] [postgresql]**

  [`Operations.create_index()`](ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index") 안에서 PostgreSQL `postgresql_include` 옵션을 사용하면, 구성 요소가 내부적으로 사용하는 테이블 객체에 추가 열을 넣어야 하는데 그렇지 않아 KeyError가 발생하던 문제를 수정했습니다. 이 문제는 [#513](https://github.com/sqlalchemy/alembic/issues/513)에서 수정된 SQL Server 문제와 동등합니다. Steven Bronson님이 풀 리퀘스트를 제공했습니다.

  참고: [#874](https://github.com/sqlalchemy/alembic/issues/874)

## 1.6.5

릴리스: May 27, 2021

### bug

- **[bug] [autogenerate]**

  `DropIndex` 작업 지시문 안의 방언별 키워드 인수가 자동 생성된 Python 코드에 렌더링되지 않던 문제를 수정했습니다. [#803](https://github.com/sqlalchemy/alembic/issues/803)의 일부로 지시문에 방언별 인수를 추가하는 지원이 개선되면서, 특히 인덱스의 실제 생성/삭제에 적용되는 “postgresql_concurrently” 같은 인수가 인덱스 삭제 작업에서도 렌더링되도록 하는 지원이 필요했습니다. Jet Zhou님이 풀 리퀘스트를 제공했습니다.

  참고: [#849](https://github.com/sqlalchemy/alembic/issues/849)

## 1.6.4

릴리스: May 24, 2021

### bug

- **[bug] [op directives] [regression]**

  방금 수정된 [#844](https://github.com/sqlalchemy/alembic/issues/844)로 인한 회귀를 수정했습니다. 이 수정은 `unique=True/index=True`에 대한 필터를 지나치게 축소하여 `op.create_table()` op에서 이 지시문들이 더 이상 동작하지 않게 했으며, 이제 수정되었습니다.

  참고: [#848](https://github.com/sqlalchemy/alembic/issues/848)

## 1.6.3

릴리스: May 21, 2021

### bug

- **[bug] [autogenerate] [regression]**

  `unique=True` / `index=True` 플래그를 사용하면 생성된 모델에서 `UniqueConstraint` 객체와, 그보다는 덜하지만 `Index` 객체가 중복되던 1.6 시리즈의 회귀를 수정했습니다.

  참고: [#844](https://github.com/sqlalchemy/alembic/issues/844)
- **[bug] [autogenerate]**

  비 POSIX 환경(윈도우)에서 쓰기 후(post-write) 훅 옵션에 정의된 경로가 잘못 이스케이프되던 버그를 수정했습니다.

  참고: [#839](https://github.com/sqlalchemy/alembic/issues/839)
- **[bug] [regression] [versioning]**

  자신의 하위(down) 리비전을 의존성으로 포함하는 리비전 파일이 순회 로직에서 무한 루프를 일으키던 회귀를 수정했습니다.

  참고: [#843](https://github.com/sqlalchemy/alembic/issues/843)

## 1.6.2

릴리스: May 6, 2021

### bug

- **[bug] [regression] [versioning]**

  1.6.1에서 방금 릴리스된 [#838](https://github.com/sqlalchemy/alembic/issues/838)과 거의 같지만 약간 다른 코드 경로에서 발생한 추가 회귀를 수정했습니다. “alembic downgrade head”(또는 동등한 명령)가 아무 리비전도 순회하지 않는 대신 실패했습니다.

  참고: [#839](https://github.com/sqlalchemy/alembic/issues/839)

## 1.6.1

릴리스: May 6, 2021

### bug

- **[bug] [regression] [versioning]**

  데이터베이스 자체가 깨끗하고 버전이 지정되지 않은 경우 “alembic downgrade base”가 실패하던 새 리비전 순회의 회귀를 수정했습니다. 추가로, 이미 존재하는 현재 헤드로 다운그레이드하려 하면 실패하던 경우도 수정합니다.

  참고: [#838](https://github.com/sqlalchemy/alembic/issues/838)

## 1.6.0

릴리스: May 3, 2021

### feature

- **[feature] [autogenerate]**

  쓰기 후(post-write) 훅 인수에서 리비전 스크립트 파일 이름의 기본 명령줄 인수 위치에 관한 문서를 수정합니다. 위치를 변경할 수 있게 하는 `REVISION_SCRIPT_FILENAME` 토큰을 구현합니다. 더 견고한 명령줄 인수 파싱을 위해 `str.split()`에서 `shlex.split()`으로 전환합니다.

  참고: [#819](https://github.com/sqlalchemy/alembic/issues/819)
- **[feature]**

  쓰기 후(post-write) 훅(`console_scripts` 유형)에 `.cwd`(현재 작업 디렉터리) 하위 옵션을 구현합니다. 이는 필요한 구성 파일을 찾기 위해 작업 디렉터리에 의존하는 pre-commit 같은 도구에 유용합니다. 문서에 pre-commit을 예제로 추가합니다. 사소한 변경: 가독성을 높이기 위해 티켓 #819의 일부 변수 이름을 변경합니다.

  참고: [#822](https://github.com/sqlalchemy/alembic/issues/822)

### bug

- **[bug] [autogenerate]**

  [`CreateIndexOp`](api/operations.md#alembic.operations.ops.CreateIndexOp "alembic.operations.ops.CreateIndexOp"), [`CreateTableOp`](api/operations.md#alembic.operations.ops.CreateTableOp "alembic.operations.ops.CreateTableOp") 등과 같은 [`MigrateOperation`](api/operations.md#alembic.operations.ops.MigrateOperation "alembic.operations.ops.MigrateOperation") 구성 요소의 구현을 리팩터링하여, 더 이상 내부적으로 각 스키마 객체의 영속적인 버전을 유지하는 데 의존하지 않도록 했습니다. 대신 작업이 호출될 때 각 작업 객체의 상태 변수를 사용하여 해당 구성 요소를 만들어 냅니다. 그 근거는 [Rewriter를 사용한 세밀한 Autogenerate 생성](api/autogenerate.md#autogen-rewriter)에서 논의된 것과 같은 작업 조작 방식을 사용하는 환경을 더 잘 지원하여, 최종 사용자 코드가 이 객체들의 공개 어트리뷰트를 조작하고 그것이 최종 출력에 표현되도록 하는 것입니다. 예를 들면 `some_create_index_op.kw["postgresql_concurrently"] = True`와 같습니다.

  이전에는 이 객체들이 자동 생성에서 만들어질 때 보통 각 구성 요소의 다른 상태 변수를 따르지 않은 채 리플렉션된 원래 요소를 내부적으로 붙들고 있어, 공개 API가 동작하지 않았습니다.

  참고: [#803](https://github.com/sqlalchemy/alembic/issues/803)
- **[bug] [environment]**

  `context.begin_transaction()` 컨텍스트 관리자 안에서 `.rollback()`이나 `.commit()`을 명시적으로 호출하면, 트랜잭션이 수동으로 닫힌 것을 예상하지 못해 블록이 끝날 때 실패하던, SQLAlchemy 1.4/2.0 호환성 전환으로 인한 회귀를 수정했습니다.

  참고: [#829](https://github.com/sqlalchemy/alembic/issues/829)
- **[bug] [autogenerate]**

  기존 테이블에 여러 열을 추가할 때 `op.add_column()` 작업의 렌더링을 개선하여, 이 문들의 순서가 애플리케이션의 테이블 메타데이터에 열이 선언된 순서와 일치하게 했습니다. 이전에는 추가된 열이 알파벳순으로 정렬되었습니다.

  참고: [#827](https://github.com/sqlalchemy/alembic/issues/827)
- **[bug] [versioning]**

  특히 다운그레이드 작업에서 브랜치가 일관되게 처리되지 않던 지속적인 문제를 해결하고, 전반적인 명확성과 유지 관리성을 높이기 위해 다운그레이드/업그레이드/리비전 순회 계산에 사용되는 알고리즘이 다시 작성되었습니다. 이 변경에는 여러 헤드가 존재할 때 “downgrade -1”과 같은 모호한 명령이 주어지면 사용 중단 경고를 발생시키는 것이 포함됩니다.

  특히 이 변경은 단일 브랜치를 분기점까지 다운그레이드할 수 있게 하는, 오랫동안 요청되어 온 사용 사례를 구현합니다.

  매우 어려운 이 문제를 성공적으로 해결하기 위해 인상적인 노력을 기울여 주신 Simon Bowly님께 크게 감사드립니다.

  참고: [#464](https://github.com/sqlalchemy/alembic/issues/464), [#765](https://github.com/sqlalchemy/alembic/issues/765)
- **[bug] [batch]**

  배치 op에 누락된 `batch_op.create_table_comment()`, `batch_op.drop_table_comment()` 지시문을 추가했습니다.

  참고: [#799](https://github.com/sqlalchemy/alembic/issues/799)

## 1.5.8

릴리스: March 23, 2021

### bug

- **[bug] [environment]**

  `URL` 객체의 변경으로 인해 “alembic current” 명령이 실패하던, SQLAlchemy 1.4로 인한 회귀를 수정했습니다.

  참고: [#816](https://github.com/sqlalchemy/alembic/issues/816)

## 1.5.7

릴리스: March 11, 2021

### bug

- **[bug] [autogenerate]**

  서드파티 레시피와 확장을 지원하기 위해, 상위 테이블이 없는 “뷰”와 같은 추가 객체 타입을 수용하도록 최근 추가된 [`EnvironmentContext.configure.include_name`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure") 훅을 조정했습니다. Oliver Rice님이 풀 리퀘스트를 제공했습니다.

  참고: [#813](https://github.com/sqlalchemy/alembic/issues/813)

## 1.5.6

릴리스: March 5, 2021

### bug

- **[bug] [mssql] [operations]**

  열 타입을 함께 변경하지 않고 열의 null 허용 여부를 변경하기 위해 MSSQL 방언이 요구하는 “existing_type” 매개변수로 인해, 새 타입도 함께 있으면 ALTER COLUMN 작업이 null 허용 여부가 빠진 두 번째 ALTER 문을 잘못 렌더링하던 버그를 수정했습니다. MSSQL 전용 규약이 “nullability”, `"type_"`, “existing_type” 세 가지가 동시에 전달되는 경우를 예상하지 못했던 것이 원인입니다.

  참고: [#812](https://github.com/sqlalchemy/alembic/issues/812)

### misc

- **[template]**

  비동기 DBAPI를 사용하는 환경을 부트스트랩하기 위한 async 템플릿을 Alembic에 추가합니다. 기존 환경을 DBAPI 드라이버와 함께 사용하도록 조정하는 방법에 대한 마이그레이션 안내를 포함하도록 쿡북을 갱신했습니다.

## 1.5.5

릴리스: February 20, 2021

### bug

- **[bug]**

  버전 1.4.0에서 SQLAlchemy의 내부 메서드 “.copy()”의 이름이 변경되므로 “._copy()”를 사용하도록 조정했습니다.
- **[bug] [environment]**

  sys.path 앞에 추가될 일련의 경로인 새 구성 파일 옵션 `prepend_sys_path`를 추가했습니다. 새로 생성되는 alembic.ini 파일의 기본값은 “.”입니다. 이는 어떤 이유로 alembic 명령줄을 실행할 때 로컬 “.” 경로가 sys.path에 들어가지 않던 오래된 문제를 수정합니다. 이 때문에 `alembic.ini`에 상대 경로가 포함되어 있으면 `env.py` 파일이 현재 경로를 기준으로 로드되는데도, “.”에 로컬로 존재하고 python 인터프리터, pytest 등 일반적인 경로로 임포트할 수 있는 애플리케이션을 Alembic이 찾지 못했습니다. 기존 설치에서 활성화하려면 alembic.ini 파일에 다음과 같이 옵션을 추가합니다:

  ```python
  # sys.path path, will be prepended to sys.path if present.
  # defaults to the current working directory.
  prepend_sys_path = .
  ```

  더 보기

  [설치](front.md#installation) - 로컬 경로에서 Alembic cli를 실행하는 경우 프로젝트를 로컬에 설치할 필요가 없음을 반영하여 문서를 갱신했습니다.

  참고: [#797](https://github.com/sqlalchemy/alembic/issues/797)

## 1.5.4

릴리스: February 3, 2021

### bug

- **[bug] [versioning]**

  다른 브랜치에 대한 의존성이 있는 리비전을 넘어 다운그레이드할 때, 상위 리비전도 그 브랜치에 의존하고 있으면 alembic_version 테이블에 잘못된 상태가 만들어져 테이블을 수동으로 복구하지 않고는 업그레이드할 수 없게 되던 버전 관리 모델의 버그를 수정했습니다.

  참고: [#789](https://github.com/sqlalchemy/alembic/issues/789)

## 1.5.3

릴리스: January 29, 2021

### bug

- **[bug] [autogenerate]**

  자동 생성 과정에서 인덱스와 고유 제약 조건에 대한 “CREATE” 및 “DROP” 문의 기본 순서를 변경했습니다. 이에 따라 예를 들어 upgrade() 작업에서 대소문자 규칙 변경 등으로 교체되는 특정 인덱스나 제약 조건이 이름 충돌을 일으키지 않습니다. 외래 키 제약 조건 객체의 경우 제약 조건은 이미 이런 방식으로 정렬되고 있으며, 테이블 객체의 경우 사용자는 어떤 경우든 보통 [`Operations.rename_table()`](ops.md#alembic.operations.Operations.rename_table "alembic.operations.Operations.rename_table")을 사용하려 할 것입니다.

  참고: [#786](https://github.com/sqlalchemy/alembic/issues/786)
- **[bug] [autogenerate] [mssql]**

  SQL Server와 관련된 여러 자동 생성 문제를 수정했습니다:

  - primary_key 열에서 리플렉션된 기본 identity를 무시
  - 서버 기본값 비교 개선

  참고: [#787](https://github.com/sqlalchemy/alembic/issues/787)
- **[bug] [autogenerate] [mysql]**

  테이블 메타데이터에서 열이 기본 키 제약 조건의 일부인 경우 `op.alter_column()`의 자동 생성 렌더링에 MySQL `existing_nullable=False`가 포함되지 않던 문제를 수정했습니다.

  참고: [#788](https://github.com/sqlalchemy/alembic/issues/788)

## 1.5.2

릴리스: January 20, 2021

### bug

- **[bug] [regression] [versioning]**

  [#757](https://github.com/sqlalchemy/alembic/issues/757)에서 도입된 새로운 “루프 감지” 기능이, 다운 리비전/의존성이 시퀀스 형식이 아닌 경우 리비전 번호와 다운 리비전 및/또는 의존성 사이에 겹치는 부분 문자열이 있는 리비전 이름에 대해 거짓 양성을 만들어 내던 회귀를 수정했습니다.

  참고: [#784](https://github.com/sqlalchemy/alembic/issues/784)
- **[bug] [environment]**

  [`sqlalchemy.engine.Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")이 이른바 “분기된(branched)” 연결, 즉 “하위” 연결을 만들기 위해 `.connect()` 메서드가 호출된 연결인 경우 Alembic이 트랜잭션을 제대로 생성하지 못하던 회귀를 수정했습니다.

  참고: [#782](https://github.com/sqlalchemy/alembic/issues/782)

## 1.5.1

릴리스: January 19, 2021

### bug

- **[bug] [commands] [installation]**

  ”templates” 디렉터리가 설치되지 않아 “list_templates”와 “init” 같은 명령이 작동하지 않던 설치 문제를 수정했습니다.

  참고: [#780](https://github.com/sqlalchemy/alembic/issues/780)

## 1.5.0

릴리스: January 18, 2021

### changed

- **[changed] [environment]**

  SQLAlchemy 1.4 및 2.0을 수용하기 위해, 마이그레이션 모델은 이제 더 이상 SQLAlchemy Connection이 개별 작업을 자동 커밋한다고 가정하지 않습니다. 이는 본질적으로 비트랜잭션 DDL을 사용하는 데이터베이스(현재 pysqlite 드라이버의 동작, MySQL)에서도 각 개별 마이그레이션을 감싸는 BEGIN/COMMIT 블록이 여전히 존재한다는 뜻입니다. 트랜잭션 DDL을 지원하는 데이터베이스는 `Environment.configure.transaction_per_migration` 플래그의 값에 따라 마이그레이션 단위 또는 전체 실행 단위로 이전과 동일한 흐름을 유지해야 합니다.
- **[changed] [environment]**

  `sqlalchemy.engine.Connection` 객체 대신 `sqlalchemy.engine.Engine`이 [`MigrationContext.configure()`](api/runtime.md#alembic.runtime.migration.MigrationContext.configure "alembic.runtime.migration.MigrationContext.configure") 메서드에 전달되면 [`CommandError`](api/exceptions.md#alembic.util.exc.CommandError "alembic.util.exc.CommandError") 예외가 발생합니다. 이전에는 경고만 표시되었습니다.
- **[changed]**

  Alembic 1.5.0은 이제 **Python 2.7과 Python 3.6 이상**, 그리고 **SQLAlchemy 1.3.0 이상**을 지원합니다. 3.6 이전의 Python 3 버전과 1.3 시리즈 이전의 SQLAlchemy 버전에 대한 지원은 제거되었습니다.

  참고: [#748](https://github.com/sqlalchemy/alembic/issues/748)

### feature

- **[feature] [autogenerate]**

  새로운 훅 [`EnvironmentContext.configure.include_name`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure")을 추가했습니다. 이 훅은 SQLAlchemy 리플렉션 과정이 일어나기 **전에** 특정 이름의 객체가 자동 생성되지 않도록 하는 수단을 제공하여 [`EnvironmentContext.configure.include_object`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure") 훅을 보완하며, 특히 [`EnvironmentContext.configure.include_schemas`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure")가 True로 설정된 경우 각 스키마 이름을 전달하는 기능을 명시적으로 지원합니다. 이는 특히 스키마가 실제로는 데이터베이스인 환경(예: MySQL)에서 [`EnvironmentContext.configure.include_schemas`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure")를 사용할 때 서버 전체에 대한 리플렉션 훑기를 방지하는 데 가장 중요합니다.

  더 보기

  [자동 생성할 대상 제어하기](autogenerate.md#autogenerate-include-hooks) - 새 문서 섹션

  참고: [#650](https://github.com/sqlalchemy/alembic/issues/650)
- **[feature] [versioning]**

  이제 리비전 환경을 로드할 때 리비전 트리에서 리비전 파일 간의 순환과 루프를 검사합니다. 리비전이 자기 자신을 가리키거나 루프를 거쳐 자기 자신에 도달할 수 있는 상황이 처리되며, 환경이 로드될 때 [`CycleDetected`](api/script.md#alembic.script.revision.CycleDetected "alembic.script.revision.CycleDetected") 예외가 발생합니다(Alembic 명령줄에서는 실패 메시지와 0이 아닌 반환 코드로 나타납니다). 이전에는 이러한 상황이 처음에 조용히 무시되었고, 리비전 순회 동작이 조용히 잘못되거나 [`RangeNotAncestorError`](api/script.md#alembic.script.revision.RangeNotAncestorError "alembic.script.revision.RangeNotAncestorError") 같은 오류를 발생시켰습니다. Koichiro Den님이 풀 리퀘스트를 제공했습니다.

  참고: [#757](https://github.com/sqlalchemy/alembic/issues/757)

### usecase

- **[usecase] [operations]**

  `Column` 객체의 “identity” 요소 렌더링 지원을 추가했습니다. 이 요소는 SQLAlchemy 1.4 버전에서 도입된 `Identity` 요소를 통해 지원됩니다.

  identity가 있는 열의 추가는 PostgreSQL, MSSQL, Oracle에서 지원됩니다. identity 옵션을 변경하거나 제거하는 것은 PostgreSQL과 Oracle에서만 지원됩니다.

  참고: [#730](https://github.com/sqlalchemy/alembic/issues/730)
- **[usecase] [commands]**

  `python -m alembic`으로 호출할 수 있도록 alembic 패키지에 `__main__.py` 파일을 추가했습니다.

### bug

- **[bug] [operations]**

  사용 중인 `Column` 객체가 이미 `table()` 또는 `Table`에 연결되어 있으면 해당 `Column`을 새 인스턴스로 얕은 복사하도록 `add_column()` 작업을 수정했습니다. 이는 하나의 `Column`이 여러 `table()` 객체와 연관되는 것을 금지하는 SQLAlchemy 이슈 #5618의 변경을 수용합니다. 이로써 이미 부모 `table()` 또는 `Table`을 참조하는 `Column`을 Alembic 작업 안에서 사용하는 지원이 재개되며, 방금 자동 생성된 작업 객체도 작동하게 됩니다.

  참고: [#753](https://github.com/sqlalchemy/alembic/issues/753)
- **[bug] [autogenerate]**

  `Table.prefixes` 요소의 렌더링을 자동 생성에 추가하여, 렌더링된 Python 코드에 이러한 지시어가 포함되도록 했습니다. Rodrigo Ce Moretto님이 풀 리퀘스트를 제공했습니다.

  참고: [#721](https://github.com/sqlalchemy/alembic/issues/721)
- **[bug] [batch]**

  배치 마이그레이션에서 변경되는 열에 대해 누락되어 있던 “주석 생성” 기능을 추가했습니다.

  참고: [#761](https://github.com/sqlalchemy/alembic/issues/761)
- **[bug] [batch]**

  PostgreSQL 방언이 배치 모드에서 더 효과적으로 작동하도록 조정했습니다. CHECK 제약 조건을 생성하는 규칙이 내장되어 있을 수 있는 Boolean이나 비네이티브 Enum 같은 데이터 타입에서, 이러한 제약 조건이 보통 PostgreSQL 백엔드에는 생성되어 있지 않다는 점을 더 올바르게 처리합니다. 이전에는 PG 전용의 특별한 “제약 조건 삭제” 단계에서 의도치 않게 이들이 무조건 존재한다고 가정했습니다.

  참고: [#773](https://github.com/sqlalchemy/alembic/issues/773)

### removed

- **[removed] [autogenerate]**

  오래전에 사용 중단된 [`EnvironmentContext.configure.include_symbol`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_symbol "alembic.runtime.environment.EnvironmentContext.configure") 훅이 제거되었습니다. [`EnvironmentContext.configure.include_object`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure")와 [`EnvironmentContext.configure.include_name`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure") 훅이 모두 이 훅의 목적을 달성합니다.
- **[removed] [commands]**

  `alembic current` 명령에서 사용 중단된 `--head_only` 옵션을 제거했습니다
- **[removed] [operations]**

  작업에서 레거시 매개변수 이름을 제거했습니다. 이 이름들은 0.8 버전부터 경고를 표시해 왔습니다. 레거시 버전 파일이 아직 업데이트되지 않은 경우 호환성을 유지하기 위해 직접 수정할 수 있습니다:

  - [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") - “type”(`"type_"` 사용) 및 “name”(“constraint_name” 사용)
  - [`Operations.create_primary_key()`](ops.md#alembic.operations.Operations.create_primary_key "alembic.operations.Operations.create_primary_key") - “cols”(“columns” 사용) 및 “name”(“constraint_name” 사용)
  - [`Operations.create_unique_constraint()`](ops.md#alembic.operations.Operations.create_unique_constraint "alembic.operations.Operations.create_unique_constraint") - “name”(“constraint_name” 사용), “source”(“table_name” 사용) 및 “local_cols”(“columns” 사용)
  - `Operations.batch_create_unique_constraint()` - “name”(“constraint_name” 사용)
  - [`Operations.create_foreign_key()`](ops.md#alembic.operations.Operations.create_foreign_key "alembic.operations.Operations.create_foreign_key") - “name”(“constraint_name” 사용), “source”(“source_table” 사용), “referent”(“referent_table” 사용)
  - `Operations.batch_create_foreign_key()` - “name”(“constraint_name” 사용), “referent”(“referent_table” 사용)
  - [`Operations.create_check_constraint()`](ops.md#alembic.operations.Operations.create_check_constraint "alembic.operations.Operations.create_check_constraint") - “name”(“constraint_name” 사용), “source”(“table_name” 사용)
  - `Operations.batch_create_check_constraint()` - “name”(“constraint_name” 사용)
  - [`Operations.create_index()`](ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index") - “name”(“index_name” 사용)
  - [`Operations.drop_index()`](ops.md#alembic.operations.Operations.drop_index "alembic.operations.Operations.drop_index") - “name”(“index_name” 사용), “tablename”(“table_name” 사용)
  - `Operations.batch_drop_index()` - “name”(“index_name” 사용),
  - [`Operations.create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table") - “name”(“table_name” 사용)
  - [`Operations.drop_table()`](ops.md#alembic.operations.Operations.drop_table "alembic.operations.Operations.drop_table") - “name”(“table_name” 사용)
  - [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column") - “name”(“new_column_name” 사용)

## 1.4.3

릴리스: September 11, 2020

### bug

- **[bug] [batch] [sqlite]**

  테이블 전체가 아니라 열의 일부로 지정된 이름 있는 CHECK 제약 조건을 삭제하는 지원을 추가했습니다. 이전에는 테이블과 연관된 제약 조건만 고려되었습니다.

  참고: [#711](https://github.com/sqlalchemy/alembic/issues/711)
- **[bug] [mysql] [ops]**

  작업이 자동 생성 단계에서 프로그래밍 방식으로 생성된 경우, DefaultClause 구성 요소의 전체 구조를 수용하지 못하여 MySQL 방언이 변경(alter) 작업에서 열의 서버 기본값을 올바르게 렌더링하지 못하던 문제를 수정했습니다.

  참고: [#736](https://github.com/sqlalchemy/alembic/issues/736)
- **[bug] [batch] [sqlite]**

  배치 모드에서 SQLite 테이블을 복사할 때 JSON 열에 적용된 CAST가 데이터 손실을 일으키던 문제를 수정했습니다. SQLite에서 JSON으로의 CAST는 데이터를 “0” 값으로 변환하는 것으로 보이기 때문입니다. 이제 SQLite의 JSON 열을 포함하여 방언별 방식으로 CAST를 건너뜁니다. Sebastián Ramírez님이 풀 리퀘스트를 제공했습니다.

  참고: [#697](https://github.com/sqlalchemy/alembic/issues/697)
- **[bug] [commands]**

  `alembic current` 명령은 이제 데이터베이스에 `alembic_version` 테이블이 아직 없더라도 이를 생성하지 않으며, 현재 버전으로 버전 없음을 반환합니다. 이로써 경쟁 조건을 일으키지 않고 마이그레이션을 병렬로 확인할 수 있습니다. Nikolay Edigaryev님이 풀 리퀘스트를 제공했습니다.

  참고: [#694](https://github.com/sqlalchemy/alembic/issues/694)
- **[bug] [batch]**

  외래 키가 참조하는 테이블의 열이 배치 작업 중에 null 타입 열로 교체되던 문제를 수정했습니다. 일반적으로 부작용은 없었지만, 이론적으로는 해당 테이블을 직접 대상으로 하는 배치 작업에도 영향을 줄 수 있었고, 열의 암시적 교체를 금지하도록 `.append_column()` 메서드를 변경하려는 향후 작업에도 방해가 될 수 있었습니다.
- **[bug] [mssql]**

  `op.drop_column`의 `mssql_drop_foreign_key=True` 플래그가 실행되는 SQL의 오타 때문에 구문 오류로 이어지던 문제를 수정했습니다. 테스트에도 동일한 오타가 있어 발견되지 않았습니다. Oleg Shigorin님이 풀 리퀘스트를 제공했습니다.

  참고: [#716](https://github.com/sqlalchemy/alembic/issues/716)

## 1.4.2

릴리스: March 19, 2020

### usecase

- **[usecase] [autogenerate]**

  SQLAlchemy 1.3.16 이상의 버전에 의존하는, 계산 열 리플렉션을 지원하는 백엔드를 수용하도록 자동 생성 비교를 조정했습니다. `Computed` 값 안의 SQL 표현식이 메타데이터와 데이터베이스 사이에서 달라지면 경고를 표시합니다. 이러한 표현식은 열을 삭제하고 다시 생성하지 않으면 변경할 수 없기 때문입니다.

  참고: [#669](https://github.com/sqlalchemy/alembic/issues/669)

### bug

- **[bug] [tests]**

  최근 릴리스된 py.test 5.4.0에서 테스트 모음이 실행되지 못하게 하던 문제를 수정했습니다.

  참고: [#668](https://github.com/sqlalchemy/alembic/issues/668)
- **[bug] [autogenerate] [mysql]**

  [#605](https://github.com/sqlalchemy/alembic/issues/605)에서 처음 추가된 새로운 “타입 비교” 로직이 만들어 내던 거짓 양성 실패를 추가로 수정했습니다. 특히 “charset”과 “collation” 같은 플래그와 관련하여 MySQL 문자열 타입에 영향을 주던 문제입니다.

  참고: [#671](https://github.com/sqlalchemy/alembic/issues/671)
- **[bug] [op directives] [oracle]**

  Oracle 백엔드에서 스키마로 한정된 이름을 사용하는 테이블 RENAME이 “to” 부분에 스키마를 포함하여 Oracle에서 거부되던 문제를 수정했습니다.

  참고: [#670](https://github.com/sqlalchemy/alembic/issues/670)

## 1.4.1

릴리스: March 1, 2020

### bug

- **[bug] [autogenerate]**

  1.4에서 [#605](https://github.com/sqlalchemy/alembic/issues/605)의 일부로 도입된 새로운 “타입 비교” 로직 때문에 MySQL “unsigned integer” 데이터 타입의 비교가 거짓 양성을 만들어 내던 회귀를 수정했습니다. 데이터베이스가 MySQL의 기본 표시 너비를 반환할 때 정규 표현식 로직이 “unsigned” 토큰을 올바르게 파싱하지 못한 것이 원인이었습니다. Paul Becotte님이 풀 리퀘스트를 제공했습니다.

  참고: [#661](https://github.com/sqlalchemy/alembic/issues/661)
- **[bug] [environment]**

  스크립트 환경을 로드할 때 “path doesn’t exist”에 대한 오류 메시지가 이제 절대 경로를 표시합니다. Rowan Hart님이 풀 리퀘스트를 제공했습니다.

  참고: [#663](https://github.com/sqlalchemy/alembic/issues/663)
- **[bug] [autogenerate]**

  명명 규칙을 사용하지 않으면서 대소문자가 섞인 제약 조건 이름을 가진 고유 제약 조건을 비교할 때 자동 생성 중에 거짓 양성이 발생하던, [#647](https://github.com/sqlalchemy/alembic/issues/647)로 인한 1.4.0의 회귀를 수정했습니다.

  참고: [#654](https://github.com/sqlalchemy/alembic/issues/654)
- **[bug] [environment]**

  alembic_version 테이블이 업데이트되거나 테이블에서 행이 삭제될 때 일치한 행 수를 검사하는 동작은 이제 방언이 UPDATE 또는 DELETE로 일치한 행에 대한 “rowcount” 개념을 지원하는지에 따라 조건부로 수행됩니다. 일부 서드파티 방언은 이 개념을 지원하지 않습니다. Ke Zhu님이 풀 리퀘스트를 제공했습니다.
- **[bug] [operations]**

  인라인 열 CHECK 제약 조건이 “ADD COLUMN” 작업 안에서 렌더링되지 않던 오래된 버그를 수정했습니다. 이제 일반 CREATE TABLE 작업과 마찬가지로 [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column") 메서드에서도 인라인 제약 조건에 대해 DDL 컴파일러를 참조합니다.

  참고: [#655](https://github.com/sqlalchemy/alembic/issues/655)

## 1.4.0

릴리스: February 4, 2020

### feature

- **[feature] [batch]**

  새 열을 배치할 구체적인 위치를 지정할 수 있는 새 매개변수 [`BatchOperations.add_column.insert_before`](ops.md#alembic.operations.BatchOperations.add_column.params.insert_before "alembic.operations.BatchOperations.add_column"), [`BatchOperations.add_column.insert_after`](ops.md#alembic.operations.BatchOperations.add_column.params.insert_after "alembic.operations.BatchOperations.add_column")를 추가했습니다. 또한 새 테이블을 생성할 때 전체 열 집합의 순서를 재배치할 수 있는 [`Operations.batch_alter_table.partial_reordering`](ops.md#alembic.operations.Operations.batch_alter_table.params.partial_reordering "alembic.operations.Operations.batch_alter_table")을 추가했습니다. 두 작업 모두 배치 모드가 `recreate="always"`를 사용하여 전체 테이블을 다시 생성할 때만 적용됩니다. 구현을 도와주신 Marcin Szymanski님께 감사드립니다.

  참고: [#640](https://github.com/sqlalchemy/alembic/issues/640)

### usecase

- **[usecase] [environment]**

  Alembic 패키지의 최상위에서 사용하던 `__file__` 어트리뷰트를 실제로 필요한 단 한 곳, 즉 config가 템플릿 디렉터리를 찾으려고 하는 위치로 옮겼습니다. 이는 Python의 메모리 전용 임포트 방식을 사용하는 환경에서 Alembic을 완전히 임포트할 수 있도록 도와줍니다. layday님이 풀 리퀘스트를 제공했습니다.

  참고: [#648](https://github.com/sqlalchemy/alembic/issues/648)

### bug

- **[bug] [autogenerate]**

  명명 규칙을 사용할 때 SQLAlchemy가 긴 제약 조건 이름을 자체적으로 잘라내는 점을 고려하도록, [#421](https://github.com/sqlalchemy/alembic/issues/421)에서 인덱스에 대해 했던 것과 비슷한 방식으로 고유 제약 조건 비교 로직을 조정했습니다. 이 단계가 없으면 고유 제약 조건 명명 규칙이나 하드코딩된 이름을 기준으로 SQLAlchemy가 잘라낸 이름이 제대로 비교되지 않습니다.

  참고: [#647](https://github.com/sqlalchemy/alembic/issues/647)
- **[bug] [autogenerate]**

  열 데이터 타입을 비교하는 접근 방식 전체를 바꾸는 “타입 비교” 로직의 대대적인 재작업이 적용되었습니다. 이제 메타데이터 타입이 생성하는 DDL 문자열과 데이터베이스에서 리플렉션된 데이터 타입을 기준으로 타입을 비교합니다. 즉, 실제로 렌더링될 내용을 기준으로 타입을 비교하며, 문자열 길이처럼 타입의 요소가 변경되면 그러한 변경도 감지합니다. SQLAlchemy Boolean과 MySQL TINYINT 사이에서 생기던 것과 같은 거짓 양성도 해결될 것입니다. 이 작업에 많은 노력과 인내를 기울여 주신 Paul Becotte님께 깊이 감사드립니다.

  참고

  *업데이트됨* - 이 변경은 `compare_against_backend` SQLAlchemy 타입 훅에 대한 지원도 제거합니다.

  더 보기

  [Autogenerate는 무엇을 감지하나요? (그리고 무엇을 감지하지 못하나요?)](autogenerate.md#autogenerate-detects) - 타입 비교에 관한 업데이트된 설명

  참고: [#605](https://github.com/sqlalchemy/alembic/issues/605)

### misc

- **[change]**

  내부 검사 루틴은 더 이상 1.4에서 사용 중단될 것으로 예상되는 SQLAlchemy의 `Inspector.from_engine()` 메서드를 사용하지 않습니다. 이제 `inspect()` 함수를 사용합니다.

## 1.3.3

릴리스: January 22, 2020

### usecase

- **[usecase] [operations]**

  `Column` 객체의 “computed” 요소 렌더링 지원을 추가했습니다. 이 요소는 SQLAlchemy 1.3.11 버전에서 도입된 새로운 `Computed` 요소를 통해 지원됩니다. Federico Caselli님이 풀 리퀘스트를 제공했습니다.

  현재 열에서 “GENERATED ALWAYS AS” 요소를 추가, 제거 또는 수정하는 ALTER COLUMN은 지원되지 않는다는 점에 유의하십시오. 적어도 PostgreSQL의 경우 데이터베이스가 이를 지원하지 않는 것으로 보입니다. 또한 SQLAlchemy는 현재 기존 열의 “GENERATED ALWAYS AS” 구문을 안정적으로 리플렉션하지 못하므로, 기존 열에 `Computed` 요소를 추가하거나 기존 열에서 제거하는 것에 대한 자동 생성 지원도 없으며, `Computed` 요소를 포함하는 새 열을 추가하는 것만 지원됩니다. 테이블 메타데이터의 `Column` 객체에서 `Computed` 요소가 제거된 경우, PostgreSQL과 Oracle은 현재 “GENERATED ALWAYS AS” 표현식을 “서버 기본값”으로 리플렉션하므로, 해당 요소를 기본값으로서 삭제하려는 op가 생성됩니다.

  참고: [#624](https://github.com/sqlalchemy/alembic/issues/624)

### bug

- **[bug] [postgresql]**

  PostgreSQL의 COMMENT 지시어가 명시적 스키마 이름과 스키마, 테이블, 열 이름에 대한 올바른 인용 규칙을 제대로 포함하지 못하던 문제를 수정했습니다. Matthew Sills님이 풀 리퀘스트를 제공했습니다.

  참고: [#637](https://github.com/sqlalchemy/alembic/issues/637)

## 1.3.2

릴리스: December 16, 2019

### bug

- **[bug] [api] [autogenerate]**

  [#579](https://github.com/sqlalchemy/alembic/issues/579)에서 도입된 회귀를 수정했습니다. 서버 기본값 렌더링 함수가 방언 구현을 요구하기 시작했지만 [`render_python_code()`](api/autogenerate.md#alembic.autogenerate.render_python_code "alembic.autogenerate.render_python_code") 편의 함수에는 이것이 포함되어 있지 않아, 서버 기본값 컨텍스트에서 사용하면 함수가 실패했습니다. 이제 이 함수는 마이그레이션 컨텍스트 인수를 받으며, 제공되지 않으면 기본 방언에 대한 컨텍스트를 생성합니다.

  참고: [#635](https://github.com/sqlalchemy/alembic/issues/635)

## 1.3.1

릴리스: November 13, 2019

### bug

- **[bug] [mssql]**

  MSSQL 방언에서 서버 기본값이나 암시적 외래 키 제약 조건을 제거하는 데 사용되는 제약 조건 삭제 실행 단계가 대상 테이블의 스키마 이름을 고려하지 못하던 버그를 수정했습니다.

  참고: [#621](https://github.com/sqlalchemy/alembic/issues/621)

## 1.3.0

릴리스: October 31, 2019

### feature

- **[feature] [command]**

  -c 명령줄 옵션 대신 alembic 구성 스크립트의 위치를 가리키는 ALEMBIC_CONFIG 환경 변수 지원을 추가했습니다.

  참고: [#608](https://github.com/sqlalchemy/alembic/issues/608)

### bug

- **[bug] [autogenerate]**

  새로운 Variant 자동 생성에서 Variant 인수의 순서가 실수로 뒤바뀌어 있던 버그를 수정했습니다.

  참고: [#131](https://github.com/sqlalchemy/alembic/issues/131)

### misc

- **[change] [compatibility]**

  SQLAlchemy 1.4에 추가된 새 함수를 활용하도록 인덱스와 고유 제약 조건의 이름이 작동하는 방식을 내부적으로 일부 수정했습니다. 이로써 SQLAlchemy는 이러한 객체에 명명 규칙을 적용하는 방식에서 더 큰 유연성을 갖습니다.

## 1.2.1

릴리스: September 24, 2019

### bug

- **[bug] [command]**

  애플리케이션들이 이 인수를 키워드 이름으로 호출하고 있는 것으로 보이므로, [`command.stamp()`](api/commands.md#alembic.command.stamp "alembic.command.stamp")의 “revisions” 인수를 “revision”으로 바꾼 이름 변경을 되돌렸습니다. Thomas Bechtold님이 풀 리퀘스트를 제공했습니다. CLI에서는 여전히 “revisions”로 알려지도록 명령줄 인터페이스에 특별한 변환도 추가했습니다.

  참고: [#601](https://github.com/sqlalchemy/alembic/issues/601)
- **[bug] [tests]**

  ”setup.py test”에서 “테스트 요구 사항”을 제거했습니다. 이 명령은 이제 어떤 경우든 제거 오류만 표시하며 이러한 요구 사항은 사용되지 않습니다.

  참고: [#592](https://github.com/sqlalchemy/alembic/issues/592)

## 1.2.0

릴리스: September 20, 2019

### feature

- **[feature] [command]**

  `alembic stamp` 명령에 새로운 `--purge` 플래그를 추가했습니다. 이 플래그는 무언가를 스탬프하기 전에 버전 테이블을 무조건 지웁니다. 이는 존재하지 않는 버전 식별자가 테이블에 남아 있을 수 있는 개발 환경에서 유용합니다. 또한 `alembic.stamp`는 이제 여러 헤드를 한 번에 설정할 수 있도록 리비전 식별자의 리스트를 지원합니다. `alembic.stamp` 명령 안에서의 전반적인 버전 식별자 처리도 많은 새 테스트와 사용 사례를 추가하면서 개선되었습니다.

  참고: [#473](https://github.com/sqlalchemy/alembic/issues/473)
- **[feature] [runtime]**

  마이그레이션 스크립트 안에서 비트랜잭션 블록을 제공하는 특별한 지시어인 새 기능 [`MigrationContext.autocommit_block()`](api/runtime.md#alembic.runtime.migration.MigrationContext.autocommit_block "alembic.runtime.migration.MigrationContext.autocommit_block")을 추가했습니다. 이 기능을 사용하려면 데이터베이스 드라이버(예: DBAPI)가 AUTOCOMMIT 격리 모드를 지원해야 합니다. 또한 이 지시어는 자동 커밋 모드에 들어가기 위해 진행 중인 기존 트랜잭션을 반드시 COMMIT해야 합니다.

  더 보기

  [`MigrationContext.autocommit_block()`](api/runtime.md#alembic.runtime.migration.MigrationContext.autocommit_block "alembic.runtime.migration.MigrationContext.autocommit_block")

  참고: [#123](https://github.com/sqlalchemy/alembic/issues/123)
- **[feature] [commands]**

  리비전 생성에 “작성 후 훅(post write hook)”을 추가했습니다. 이를 통해 리비전 Python 스크립트가 생성된 뒤 사용자 정의 로직을 실행할 수 있습니다. 보통 “Black”이나 “autopep8” 같은 코드 포매터를 실행하는 용도이지만, 사용자 정의 Python 함수나 스크립트를 포함하여 임의의 렌더링 후 훅에도 사용할 수 있습니다. 훅은 alembic.ini 파일에 `[post_write_hooks]` 섹션을 제공하여 활성화합니다. 새로 생성된 리비전 스크립트에 임의의 Python 실행 파일을 실행하는 단일 훅이 제공되며, Black 같은 코드 포매터를 실행하도록 구성할 수 있습니다. 전체 예제는 문서에 포함되어 있습니다.

  더 보기

  [생성된 리비전에 후처리와 Python 코드 포매터 적용하기](autogenerate.md#post-write-hooks)

  참고: [#307](https://github.com/sqlalchemy/alembic/issues/307)
- **[feature] [environment]**

  `alembic init`에 새로운 플래그 `--package`를 추가했습니다. Alembic 마이그레이션 파일 등이 패키지 트리 안에 있고 모듈로 임포트할 수 있는 환경에서 이 플래그를 지정하면 버전 위치와 환경 위치에 추가로 `__init__.py` 파일이 추가됩니다.

  참고: [#463](https://github.com/sqlalchemy/alembic/issues/463)

### usecase

- **[usecase] [autogenerate]**

  방언별 `**kwargs`가 있는 `Column` 객체에 대한 자동 생성 지원을 추가했습니다. 이 기능은 SQLAlchemy 1.3에서 처음 추가되었습니다. 여기에는 SQLite “on conflict”와 일부 서드파티 방언이 사용하는 옵션이 포함됩니다.

  참고: [#518](https://github.com/sqlalchemy/alembic/issues/518)
- **[usecase] [autogenerate]**

  SQLAlchemy `Variant` 데이터 타입의 렌더링을 추가했습니다. 이 타입은 기본 타입에 하나 이상의 `.with_variant()` 메서드 호출을 더한 형태로 렌더링됩니다.

  참고: [#131](https://github.com/sqlalchemy/alembic/issues/131)
- **[usecase] [commands]**

  > 단순한 오타 문제로 의도치 않게 마이그레이션이 실행되는 것을 막기 위해, Alembic 리비전 번호가 최소 네 글자 이상일 때만 부분 일치 규칙으로 해석되도록 명령 인터페이스의 리비전 조회 동작을 더 엄격하게 만들었습니다.

  참고: [#534](https://github.com/sqlalchemy/alembic/issues/534)

### bug

- **[bug] [autogenerate]**

  일련의 마이그레이션 작업에 대한 Python 렌더링을 개선하여, 하위 지시어의 존재 여부가 아니라 해당 작업 아래에 실제로 렌더링된 Python 코드 줄이 없는지를 기준으로 [`UpgradeOps`](api/operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 또는 [`DowngradeOps`](api/operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps")에 단일 “pass”가 렌더링되도록 했습니다. [`ModifyTableOps`](api/operations.md#alembic.operations.ops.ModifyTableOps "alembic.operations.ops.ModifyTableOps") 지시어에서 생성되던 추가 “pass” 줄을 제거하여, 작업 재작성 시나리오에서 이들이 중복되지 않도록 했습니다.

  참고: [#550](https://github.com/sqlalchemy/alembic/issues/550)
- **[bug] [autogenerate]**

  [`Operations.create_table_comment()`](ops.md#alembic.operations.Operations.create_table_comment "alembic.operations.Operations.create_table_comment")와 [`Operations.drop_table_comment()`](ops.md#alembic.operations.Operations.drop_table_comment "alembic.operations.Operations.drop_table_comment") 안에서 테이블 수준 주석의 텍스트를 렌더링할 때, 자동 생성으로 렌더링된 Python 코드 안에서 따옴표가 제대로 이스케이프되지 않던 버그를 수정했습니다.

  참고: [#549](https://github.com/sqlalchemy/alembic/issues/549)
- **[bug] [autogenerate]**

  [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 객체가 처리한 지시어를 메모이제이션하도록 로직을 수정하여, 특정 지시어를 한 번만 처리하도록 보장할 수 있게 했습니다. 또한 “multidb” 템플릿에 나와 있는 것과 같은 다중 패스 자동 생성 방식에서 올바르게 작동하도록 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")를 수정했습니다. 어떤 지시어가 처리되었는지 추적함으로써, 요소가 추가되는 동안 동일한 구조에 대해 [`Rewriter`](api/autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter")를 여러 번 호출하는 다중 패스 방식이 동일한 요소에 중복 작업을 두 번 이상 실행하지 않고 작동할 수 있습니다.

  참고: [#505](https://github.com/sqlalchemy/alembic/issues/505)

### misc

- **[change: py3k]**

  Python 3.4 지원이 중단되었습니다. 업스트림 도구(pip, mysqlclient 등)가 이미 Python 3.4 지원을 중단하고 있으며, Python 3.4 자체도 더 이상 유지 관리되지 않기 때문입니다.

## 1.1.0

릴리스: August 26, 2019

### usecase

- **[usecase] [commands]**

  ”alembic init” 명령은 이제 대상 디렉터리가 존재하더라도 비어 있기만 하면 진행됩니다. 이전에는 디렉터리가 존재하면 진행되지 않았습니다. 새 동작은 git의 동작을 본뜬 것으로, Alembic 대상 디렉터리를 alembic init으로 생성하는 대신 이미 마운트해 두어야 할 수 있는 컨테이너나 기타 배포 환경을 수용하기 위한 것입니다. Aviskar KC님이 풀 리퀘스트를 제공했습니다.

  참고: [#571](https://github.com/sqlalchemy/alembic/issues/571)

### bug

- **[bug] [commands]**

  psycopg2 같은 일부 방언에 적용되는 이중 퍼센트 로직이 `--sql` 모드에서 렌더링되던 버그를 수정했습니다. SQL 생성에 사용되는 방언으로 방언 옵션을 전달할 수 있게 하고 `paramstyle="named"`를 제공하여 퍼센트 기호를 이중으로 쓸 필요가 없도록 했습니다. 이 문제를 겪는 사용자는 기존 env.py 스크립트의 오프라인 context.configure()에 `dialect_opts={"paramstyle": "named"}`를 추가해야 합니다. 예제는 `alembic/templates/generic/env.py` 템플릿을 참조하십시오.

  참고: [#562](https://github.com/sqlalchemy/alembic/issues/562)
- **[bug] [py3k]**

  pep3147 사용 가능 여부를 감지하고 .pyc 파일을 찾는 데 사용되는, 사용 중단된 “imp” 모듈의 사용을 수정했습니다. 이 모듈은 테스트 모음 실행 중에 사용 중단 경고를 표시하기 시작했습니다. 이전에는 테스트 모음에서 경고가 표시되지 않았으며, 이 변화는 py.test 자체의 변경 때문일 수 있지만 분명하지 않습니다. pep3147 검사는 이제 Python 3.5 이상의 모든 버전에서 True로 설정되며, 사용 가능한 경우 importlib를 사용합니다. distutils 같은 일부 의존성은 여전히 이 경고를 표시할 수 있다는 점에 유의하십시오. 이 경고를 표시하는 의존성도 수용하도록 테스트를 조정했습니다.
- **[bug] [mysql]**

  MySQL에서 열 이름 변경을 실행할 때 existing_comment로 지정했더라도 열 주석이 보존되지 않던 문제를 수정했습니다.

  참고: [#594](https://github.com/sqlalchemy/alembic/issues/594)
- **[bug] [setup]**

  ”python setup.py test” 기능을 제거하고 “tox”를 직접 실행하는 방식으로 바꾸었습니다. Pypa / pytest 개발자들에 따르면 “setup.py” 명령은 전반적으로 tox로 대체되며 사용 중단되는 방향으로 가고 있습니다. 인수 없이 “tox”를 실행하면 설치된 기본 Python 인터프리터에 대해 테스트 모음을 한 번 실행하도록 tox.ini 스크립트를 업데이트했습니다.

  더 보기

  <https://github.com/pypa/setuptools/issues/1684>

  <https://github.com/pytest-dev/pytest/issues/5534>

  참고: [#592](https://github.com/sqlalchemy/alembic/issues/592)

### misc

- **[change]**

  Alembic 1.1은 SQLAlchemy의 최소 버전을 1.1로 올립니다. Python 요구 사항은 이전과 마찬가지로 Python 2.7, 또는 3.x 시리즈의 경우 Python 3.4로 유지됩니다.
- **[change] [internals]**

  Alembic의 테스트 모음은 이제 SQLAlchemy의 테스트 프레임워크를 직접 사용합니다. 이전에는 구버전 SQLAlchemy로 테스트할 수 있도록 대부분 SQLAlchemy의 것을 복사한 자체 버전의 프레임워크를 Alembic이 갖고 있었습니다. 두 프로젝트 모두 공통 테스트 프레임워크의 개선을 활용할 수 있도록 이 코드의 대부분을 제거했습니다.

## 1.0.11

릴리스: June 25, 2019

### bug

- **[bug] [autogenerate] [batch] [sqlite]**

  SQLite 서버 기본값 리플렉션은 `datetime()` 기본값처럼 상수가 아닌 표현식으로 감지된 열 기본값 표현식을 괄호로 감싸도록 보장합니다. 이는 SQL 표현식을 DDL로 보낼 때 괄호로 묶어야 한다는 요구 사항을 수용하기 위한 것입니다. 다른 방언 및 기존 테스트 모음(Alembic의 것 등)과 최대한 상호 호환되도록 상수 표현식에는 괄호를 추가하지 않으며, 이를 위해서는 표현식을 스캔하여 상수 숫자 값과 문자열 값을 걸러 내야 합니다. 이 로직은 현재 자동 생성과 배치 마이그레이션인 두 개의 “리플렉션->DDL 왕복” 경로에 추가되었습니다. 자동 생성에서는 로직이 렌더링 쪽에 있고, 배치에서는 열 리플렉션 훅으로 설치됩니다.

  참고: [#579](https://github.com/sqlalchemy/alembic/issues/579)
- **[bug] [autogenerate] [sqlite]**

  직접 괄호를 추가한 `text()` 구성 요소와 SQLAlchemy SQLite 방언이 괄호를 렌더링하도록 맡긴 구성 요소를 비교하는 경우를 수용하고, 따옴표가 있는 값과 없는 값 같은 다양한 형태의 상수 표현식에 대한 지원을 개선하도록 SQLite 서버 기본값 비교를 개선했습니다.

  참고: [#579](https://github.com/sqlalchemy/alembic/issues/579)
- **[bug] [autogenerate]**

  자동 생성이 서버 기본값을 만들 때 “literal_binds” 플래그가 설정되지 않아 리터럴 값이 포함된 함수의 서버 기본값 비교가 실패하던 버그를 수정했습니다.
- **[bug] [mysql]**

  MySQL 8.0.16부터 추가된 MySQL “DROP CHECK” 지원을 추가했습니다. 이는 CHECK 제약 조건에 대한 MariaDB의 “DROP CONSTRAINT”와는 별개입니다. MySQL Alembic 구현은 이제 server_version_info에서 “MariaDB”를 확인하여 어느 것을 사용할지 결정합니다.

  참고: [#554](https://github.com/sqlalchemy/alembic/issues/554)
- **[bug] [mysql] [operations]**

  CURRENT_TIMESTAMP, NOW() 및 아마도 DATETIME/TIMESTAMP 열에만 사용할 수 있는 다른 함수로 된 서버 기본값을 변경할 때 MySQL 데이터베이스가 CHANGE COLUMN을 사용해야 하는 문제를 수정했습니다. 이 경우 MariaDB는 CHANGE와 ALTER COLUMN을 모두 지원하지만 MySQL 데이터베이스는 CHANGE만 지원합니다. 따라서 새 로직은 서버 기본값 변경이 DateTime 계열 열에 대한 것이면 CHANGE 형식을 무조건 사용합니다. 대다수의 경우 서버 기본값은 CURRENT_TIMESTAMP이며, 여기에는 SQLAlchemy가 현재 별도의 필드로 지원하지 않는 “ON UPDATE CURRENT_TIMESTAMP” 지시어가 함께 묶여 있을 수도 있기 때문입니다. 이 수정은 또한 “ON UPDATE” 절이 있고 일부 MariaDB 버전에서처럼 조정해야 할 괄호가 있는 경우의 서버 기본값 비교 로직도 개선합니다.

  참고: [#564](https://github.com/sqlalchemy/alembic/issues/564)
- **[bug] [environment]**

  Alembic이 표시하는 경고에 이제 기본 스택 수준 2가 포함되며, 경우에 따라서는 3으로 설정됩니다. 이는 경고가 발생한 위치를 더 정확히 가리키도록 돕기 위한 것입니다. Ash Berlin-Taylor님이 풀 리퀘스트를 제공했습니다.
- **[bug] [py3k]**

  `getargspec()`에 대한 Python 호환 루틴을 Python 3.3의 `getfullargspec()`에 기반한 완전히 벤더링된 버전으로 교체했습니다. 원래 Python 3.8 알파 버전에서는 이 함수에 대해 사용 중단 경고가 표시되고 있었습니다. 이 변경은 되돌려졌지만, `getfullargspec()`의 Python 3 구현이 `Signature`를 기반으로 다시 작성된 3.4 시리즈부터 10배가량 느리다는 점이 관찰되었습니다. Python은 이 상황을 개선할 계획이지만, SQLAlchemy 프로젝트들은 향후 문제를 피하기 위해 당분간 단순한 대체 구현을 사용합니다.

  참고: [#563](https://github.com/sqlalchemy/alembic/issues/563)

## 1.0.10

릴리스: April 28, 2019

### bug

- **[bug] [commands]**

  0.9.0 릴리스에서 도입된, 명령의 도움말 텍스트가 의도치 않게 command.py 모듈의 함수 독스트링까지 포함하도록 확장되던 버그를 수정했습니다. 원래 의도대로 각 독스트링에서 첫 줄 바꿈 앞의 첫 줄(들)만 참조하도록 로직을 조정했습니다.

  참고: [#552](https://github.com/sqlalchemy/alembic/issues/552)
- **[bug] [mysql] [operations]**

  [`RevisionMap.get_revisions()`](api/script.md#alembic.script.revision.RevisionMap.get_revisions "alembic.script.revision.RevisionMap.get_revisions") 및 다른 메서드에 리비전 번호가 문자열 또는 문자열 컬렉션으로 전달되도록 보장하는 단언문을 추가했습니다. 특히 MySQL의 드라이버 문제로 여기에 의도치 않게 바이트가 전달되어 나중에 실패로 이어질 수 있습니다.

  참고: [#551](https://github.com/sqlalchemy/alembic/issues/551)
- **[bug] [autogenerate] [mysql]**

  [`EnvironmentContext.configure.compare_server_default`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.compare_server_default "alembic.runtime.environment.EnvironmentContext.configure") 플래그를 `True`로 설정하여 사용할 때, 데이터베이스에 기존 서버 기본값이 없는 `Integer` 열의 테이블 메타데이터에 서버 기본값이 새로 도입되면 `TypeError`가 발생하던 버그를 수정했습니다.

  참고: [#553](https://github.com/sqlalchemy/alembic/issues/553)

## 1.0.9

릴리스: April 15, 2019

### bug

- **[bug] [operations]**

  `alembic.op` 네임스페이스를 생성하는 데 사용되는 내부 방식을 단순화하여 더 이상 전체 메서드 시그니처(즉, 일반적인 `*args, **kw` 대신)를 생성하려고 시도하지 않습니다. 이는 어차피 대부분의 경우 작동하지 않았고, 드물게는 실제 인수 이름에 산발적으로 접근할 수 있게 되어 인수 시그니처에 누락된 심벌 때문에 함수를 생성할 때 실패했습니다.

  참고: [#548](https://github.com/sqlalchemy/alembic/issues/548)

## 1.0.8

릴리스: March 4, 2019

### bug

- **[bug] [operations]**

  SQLAlchemy 인용 함수의 사용 중단된 `force` 매개변수 사용을 제거했습니다. 이 매개변수는 향후 릴리스에서 제거될 예정입니다. Parth Shandilya(ParthS007)님이 풀 리퀘스트를 제공했습니다.

  참고: [#528](https://github.com/sqlalchemy/alembic/issues/528)
- **[bug] [autogenerate] [postgresql] [py3k]**

  Python 3.7의 정규 표현식 동작 변경 때문에, Python 3.7에서만 PostgreSQL 방언의 서버 기본값 비교가 빈 문자열에 대해 실패하던 문제를 수정했습니다.

  참고: [#541](https://github.com/sqlalchemy/alembic/issues/541)

## 1.0.7

릴리스: January 25, 2019

### bug

- **[bug] [autogenerate]**

  새로운 주석 지원에서 주석에 대해 자동 생성된 Python 코드가 `repr()`을 사용하지 않아 따옴표 처리에 문제가 생기던 문제를 수정했습니다. Damien Garaud님이 풀 리퀘스트를 제공했습니다.

  참고: [#529](https://github.com/sqlalchemy/alembic/issues/529)

## 1.0.6

릴리스: January 13, 2019

### feature

- **[feature] [operations]**

  지원되는 백엔드에 테이블 및 열 수준 주석을 추가했습니다. 새로운 메서드 [`Operations.create_table_comment()`](ops.md#alembic.operations.Operations.create_table_comment "alembic.operations.Operations.create_table_comment")와 [`Operations.drop_table_comment()`](ops.md#alembic.operations.Operations.drop_table_comment "alembic.operations.Operations.drop_table_comment")가 추가되었습니다. 새 인수 [`Operations.alter_column.comment`](ops.md#alembic.operations.Operations.alter_column.params.comment "alembic.operations.Operations.alter_column")와 [`Operations.alter_column.existing_comment`](ops.md#alembic.operations.Operations.alter_column.params.existing_comment "alembic.operations.Operations.alter_column")가 [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column")에 추가되었습니다. 테이블과 열에서 주석의 추가/삭제가 생성되도록, 그리고 [`Operations.create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table"), [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column")이 모두 원본 `Table` 또는 `Column` 객체의 주석 필드를 포함하도록 자동 생성 지원도 추가되었습니다.

  참고: [#422](https://github.com/sqlalchemy/alembic/issues/422)

## 1.0.5

릴리스: November 27, 2018

### bug

- **[bug] [py3k]**

  남아 있던 Python 3 사용 중단 경고를 해결했습니다. 여기에는 inspect.formatargspec() 사용을 Python 표준 라이브러리에서 복사한 벤더링된 버전으로 처리한 것, 추상 기본 클래스에 대해 테스트할 때 Python 3.3 이상에서 collections.abc를 임포트하는 것, log.warn()이 사용된 한 곳의 수정, 그리고 몇몇 유효하지 않은 이스케이프 시퀀스가 포함됩니다.

  참고: [#507](https://github.com/sqlalchemy/alembic/issues/507)

## 1.0.4

릴리스: November 27, 2018

- **[change]**

  코드 호스팅이 <https://github.com/sqlalchemy/alembic> 의 GitHub로 이전되었습니다. 또한 주요 Alembic 웹사이트 문서의 URL은 이제 <https://alembic.sqlalchemy.org> 입니다.

## 1.0.3

릴리스: November 14, 2018

### bug

- **[bug] [mssql]**

  `mssql_include`를 처리하는 로직이 플래그가 없는 경우를 올바르게 해석하지 못하여 SQL Server에 대한 `op.create_index` 지시어 전체를 깨뜨리던, [#513](https://github.com/sqlalchemy/alembic/issues/513)으로 인한 회귀를 수정했습니다.

  참고: [#516](https://github.com/sqlalchemy/alembic/issues/516)

## 1.0.2

릴리스: October 31, 2018

### bug

- **[bug] [autogenerate]**

  주로 Postgresql “xmin” 열과 함께 사용되는 `Column`의 `system=True` 플래그가 이제 자동 생성 렌더링 과정에서 렌더링되어 해당 열을 DDL에서 제외할 수 있습니다. 또한 system=True 열을 모델에 추가해도 이 열은 데이터베이스에 암시적으로 존재하므로 자동 생성 차이가 생기지 않습니다.

  참고: [#515](https://github.com/sqlalchemy/alembic/issues/515)
- **[bug] [mssql]**

  [`Operations.create_index()`](ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index") 안에서 SQL Server `mssql_include` 옵션을 사용하면 KeyError가 발생하던 문제를 수정했습니다. 구성 요소가 내부적으로 사용하는 테이블 객체에 추가 열을 넣어야 했기 때문입니다.

  참고: [#513](https://github.com/sqlalchemy/alembic/issues/513)

## 1.0.1

릴리스: October 17, 2018

### bug

- **[bug] [commands]**

  리비전 설명이 사실상 두 번 포매팅되던 문제를 수정했습니다. % 같은 문자가 포함된 리비전 설명의 경우, config.print_stdout 호출이 함수에 전달된 추가 인수를 포매팅하려고 시도했기 때문에 stdout에 출력을 쓰는 것이 실패했습니다. 이제 이 수정은 출력 텍스트와 함께 인수가 제공된 경우에만 문자열 포매팅을 적용합니다.

  참고: [#497](https://github.com/sqlalchemy/alembic/issues/497)
- **[bug] [autogenerate]**

  사용자 정의된 [`MigrationScript`](api/operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 인스턴스가 `.imports` 데이터 멤버에 항목을 포함할 때 제거된 메서드 `union_update()`가 사용되어 AttributeError가 발생하던 문제를 수정했습니다.

  참고: [#512](https://github.com/sqlalchemy/alembic/issues/512)

## 1.0.0

릴리스: July 13, 2018

### feature

- **[feature] [general]**

  Alembic 1.0에서는 Python 2.6 / 3.3 지원이 중단되어, 고정된 setup.py와 범용 휠을 빌드할 수 있게 됩니다. Hugo님이 풀 리퀘스트를 제공했습니다.

  참고: [#491](https://github.com/sqlalchemy/alembic/issues/491)
- **[feature] [general]**

  1.0 릴리스와 함께 Alembic이 지원하는 최소 SQLAlchemy 버전은 이전의 0.7.9에서 0.9.0으로 올라갑니다.

### bug

- **[bug] [batch]**

  배치에서 기본 키 열을 삭제한 다음 같은 이름으로 primary_key 플래그 없이 다시 추가하면 기존 PrimaryKeyConstraint에서 제거되지 않던 문제를 수정했습니다. 새 PrimaryKeyConstraint가 추가되면 이전과 마찬가지로 그대로 사용됩니다.

  참고: [#502](https://github.com/sqlalchemy/alembic/issues/502)

## 0.9.10

릴리스: June 29, 2018

### bug

- **[bug] [autogenerate]**

  ”op.drop_constraint()” 지시어는 이제 다른 모든 op 지시어에서 “schema”가 렌더링되는 것과 동일한 방식으로 스키마 이름을 `repr()`을 사용해 렌더링합니다. Denis Kataev님이 풀 리퀘스트를 제공했습니다.
- **[bug] [autogenerate]**

  외부 방언이 Postgresql 방언과 비슷한 방식으로 배열 같은 “중첩된” 타입의 렌더링을 지원할 수 있도록 기본 기능을 추가했습니다.

  참고: [#494](https://github.com/sqlalchemy/alembic/issues/494)
- **[bug] [autogenerate]**

  ”autoincrement=True”를 지정한 열에서 이것이 렌더링되지 않던 문제를 수정했습니다. SQLAlchemy 1.1부터는 이것이 더 이상 “autoincrement”의 기본값이 아니기 때문입니다. 이 동작은 SQLAlchemy 1.1.0 이상에서만 적용된다는 점에 유의하십시오. 1.1 이전의 SQLAlchemy에서는 이전과 마찬가지로 “autoincrement=True”가 렌더링되지 않습니다. Elad Almos님이 풀 리퀘스트를 제공했습니다.

## 0.9.9

릴리스: March 22, 2018

### feature

- **[feature] [commands]**

  `alembic history` 명령에 새로운 플래그 `--indicate-current`를 추가했습니다. 버전을 나열할 때, 해당 버전이 대상 데이터베이스의 현재 헤드임을 나타내는 “(current)” 토큰을 포함합니다. Kazutaka Mise님이 풀 리퀘스트를 제공했습니다.

  참고: [#481](https://github.com/sqlalchemy/alembic/issues/481)

### bug

- **[bug] [autogenerate] [mysql]**

  MySQL 서버 기본값 비교와 관련된 0.9.6 버전의 [#455](https://github.com/sqlalchemy/alembic/issues/455) 수정은 테스트 자체도 깨져 있어 작동하지 않는다는 사실을 드러내지 못했기 때문에 전혀 기능하지 않았습니다. CURRENT_TIMESTAMP 같은 서버 기본값을 current_timestamp()와 비교하는 정규 표현식을 바로잡았습니다.

  참고: [#455](https://github.com/sqlalchemy/alembic/issues/455)
- **[bug] [autogenerate] [mysql]**

  [#455](https://github.com/sqlalchemy/alembic/issues/455)에서 추가된 잘못된 정규식 때문에 MySQL 서버 기본값 비교가 사실상 전혀 작동하지 않던 버그를 수정했습니다. 또한 정수 기반 서버 기본값을 보고할 때의 MariaDB 10.2 인용 차이도 수용합니다.

  참고: [#483](https://github.com/sqlalchemy/alembic/issues/483)
- **[bug] [mysql] [operations]**

  MySQL용 `op.drop_constraint()`에서 제약 조건 이름에 인용 규칙이 적용되지 않던 버그를 수정했습니다.

  참고: [#487](https://github.com/sqlalchemy/alembic/issues/487)

## 0.9.8

릴리스: February 16, 2018

### bug

- **[bug] [runtime]**

  `Script.as_revision_number()` 메서드가 ‘heads’ 식별자를 수용하지 못하여, 여러 헤드가 있을 때 [`EnvironmentContext.get_head_revisions()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_head_revisions "alembic.runtime.environment.EnvironmentContext.get_head_revisions")와 [`EnvironmentContext.get_revision_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_revision_argument "alembic.runtime.environment.EnvironmentContext.get_revision_argument") 메서드를 사용할 수 없던 버그를 수정했습니다. :meth:.`EnvironmentContext.get_head_revisions` 메서드는 문서화된 대로 모든 경우에 튜플을 반환합니다.

  참고: [#482](https://github.com/sqlalchemy/alembic/issues/482)
- **[bug] [autogenerate] [postgresql]**

  `ExcludeConstraint`의 자동 생성이 대소문자를 구분하는 문자가 있는 Column에 대해 따옴표로 묶인 이름을 그대로 렌더링하여, Table의 인라인 멤버로 호출하면 따옴표로 묶인 이름을 찾을 수 없다는 스택 트레이스가 발생하던 버그를 수정했습니다. 이제 전달된 Column 객체는 `sa.column('name')`으로 렌더링됩니다.

  참고: [#478](https://github.com/sqlalchemy/alembic/issues/478)
- **[bug] [autogenerate]**

  인덱스를 소유한 테이블을 삭제하는 마이그레이션에 인덱스가 포함되지 않던 버그를 수정했습니다. 이제 이 수정은 인덱스에 대한 DROP INDEX도 미리 실행하지만, 더 중요하게는 다운그레이드 마이그레이션에 CREATE INDEX를 포함합니다.

  참고: [#468](https://github.com/sqlalchemy/alembic/issues/468)
- **[bug] [postgresql]**

  postgresql.HSTORE의 text_type 매개변수를 렌더링할 때 모듈 접두사의 자동 생성을 수정했습니다. 이는 ARRAY의 타입과 JSON의 text_type에 대해 하는 방식과 거의 같습니다.

  참고: [#480](https://github.com/sqlalchemy/alembic/issues/480)
- **[bug] [mysql]**

  이제 실제 CHECK 제약 조건을 갖는 MariaDB 10.2를 지원하기 위해 MySQL Alembic 방언에 DROP CONSTRAINT 지원을 추가했습니다. 이 변경은 자동 생성 지원을 추가하지 **않으며**, op.drop_constraint()가 작동하도록 하는 지원만 추가한다는 점에 유의하십시오.

  참고: [#479](https://github.com/sqlalchemy/alembic/issues/479)

## 0.9.7

릴리스: January 16, 2018

### bug

- **[bug] [autogenerate]**

  [#421](https://github.com/sqlalchemy/alembic/issues/421)로 인해 대소문자를 구분하는 인용 규칙이 인덱스 이름의 비교 로직을 방해하여, 대소문자를 구분하는 이름의 인덱스가 추가된 것으로 표시되던 회귀를 수정했습니다. SQLAlchemy 0.9 이상 시리즈에서 작동합니다.

  참고: [#472](https://github.com/sqlalchemy/alembic/issues/472)
- **[bug] [autogenerate] [postgresql]**

  고유 제약 조건이 암시적으로 생성한 인덱스를 건너뛰는 것과 달리, 자동 생성이 Postgresql EXCLUDE 제약 조건이 암시적으로 생성한 인덱스에 대해 DROP 문을 만들어 내던 버그를 수정했습니다. SQLAlchemy 1.0.x의 개선된 “duplicates index” 메타데이터를 사용하며, 올바르게 작동하려면 SQLAlchemy 1.0.x 이상의 버전이 필요합니다.

  참고: [#461](https://github.com/sqlalchemy/alembic/issues/461)

## 0.9.6

릴리스: October 13, 2017

### feature

- **[feature] [commands]**

  `alembic history` 명령은 이제 `revision_environment` 구성 플래그가 True로 설정되어 있으면 리비전 환경 `env.py`를 무조건 사용합니다. 이전에는 이력 지정이 데이터베이스에 저장된 리비전 토큰에 대한 것일 때만 환경이 호출되었습니다.

  참고: [#447](https://github.com/sqlalchemy/alembic/issues/447)

### bug

- **[bug] [commands]**

  `StopIteration`을 `return`으로 바꾸고 Python 3에서 `getargspec()` 대신 `getfullargspec()`을 사용하여 몇 가지 Python3.6 사용 중단 경고를 수정했습니다.

  참고: [#458](https://github.com/sqlalchemy/alembic/issues/458)
- **[bug] [commands]**

  0.9.5에서 수정된 [#441](https://github.com/sqlalchemy/alembic/issues/441)에 대한 추가 사항으로, 상대 마이그레이션 기능 때문에 역시 문제를 일으키는 마이그레이션 이름의 `+` 기호도 걸러 내는 것을 잊었습니다.

  참고: [#441](https://github.com/sqlalchemy/alembic/issues/441)
- **[bug] [autogenerate]**

  `ARRAY` 타입의 “내부” 타입에 올바른 모듈 임포트를 추가하는 [#85](https://github.com/sqlalchemy/alembic/issues/85) 수정을 확장하는 버그를 수정했습니다. 이제 이 수정은 SQLAlchemy 1.1에 추가된 일반 `sqlalchemy.types.ARRAY` 타입을 수용하며, Postgresql 방언의 존재 여부와 관계없이 내부 타입을 올바르게 렌더링합니다.

  참고: [#442](https://github.com/sqlalchemy/alembic/issues/442)
- **[bug] [mysql]**

  리플렉션 중에 데이터베이스가 함수를 나타내는 방식이 바뀌어 MariaDB 10.2에서 CURRENT_TIMESTAMP의 서버 기본값 비교가 실패하던 버그를 수정했습니다.

  참고: [#455](https://github.com/sqlalchemy/alembic/issues/455)
- **[bug] [autogenerate]**

  `Numeric` 타입은 렌더링할 때 “scale” 인수를 건너뛰는데도, Python 측 `Numeric`이 “precision”은 None이면서 None이 아닌 “scale”을 실수로 지정한 경우 `Numeric` 타입 비교에서 차이가 발생하던 버그를 수정했습니다. Ivan Mmelnychuk님이 풀 리퀘스트를 제공했습니다.
- **[bug] [batch]**

  동일한 데이터베이스 스키마에 대해 여러 배치 작업이 동시에 실행되는 드문 경우의 충돌을 피하기 위해, 이제 배치 모드의 임시 테이블 이름은 원본 테이블 이름 자체를 바탕으로 생성됩니다.

  참고: [#457](https://github.com/sqlalchemy/alembic/issues/457)
- **[bug] [autogenerate]**

  `ForeignKeyConstraint`는 이제 `link_to_name` 플래그가 설정되어 있을 때 “key”에서 이름을 해석하려고 시도하지 않으므로 올바르게 렌더링될 수 있습니다. 또한 참조되는 원격 테이블에 원격 열 이름이 없더라도 제약 조건이 있는 그대로 렌더링됩니다.

  참고: [#456](https://github.com/sqlalchemy/alembic/issues/456)
- **[bug] [py3k] [runtime]**

  env.py 파일과 버전 관리 파일을 찾고 로드할 때 Python2/3x, pep3149 여부, PYTHONOPTIMIZE 여부의 모든 조합을 완전히 처리할 수 있도록 “소스 없는(sourceless)” 시스템을 재작업했습니다. 여기에는 `__pycache__` 안의 파일을 찾는 것과 `versions/__pycache__`에만 있을 수 있는 버전 파일을 나열하는 것, `versions/__pycache__`와 `versions/`에 동시에 있을 수 있는 버전 파일의 중복을 제거하는 것, pep488의 존재 여부에 따라 .pyc 또는 .pyo 파일을 올바르게 찾는 것이 포함됩니다. importlib와 관련된 최신 Python3x 사용 중단 경고도 수정되었습니다.

  참고: [#449](https://github.com/sqlalchemy/alembic/issues/449)

## 0.9.5

릴리스: August 9, 2017

### bug

- **[bug] [commands]**

  [`revision()`](api/commands.md#alembic.command.revision "alembic.command.revision") 명령에 전달된 “–rev-id”에 대시나 골뱅이 기호가 포함되어 있으면 리비전을 찾는 데 사용되는 명령 표기법을 방해하므로 [`CommandError`](api/exceptions.md#alembic.util.exc.CommandError "alembic.util.exc.CommandError") 예외가 발생합니다.

  참고: [#441](https://github.com/sqlalchemy/alembic/issues/441)
- **[bug] [postgresql]**

  [`Operations.drop_index()`](ops.md#alembic.operations.Operations.drop_index "alembic.operations.Operations.drop_index")에 방언별 키워드 인수 지원을 추가했습니다. 여기에는 `postgresql_concurrently` 등에 대한 지원이 포함됩니다.

  참고: [#424](https://github.com/sqlalchemy/alembic/issues/424)
- **[bug] [commands]**

  [#425](https://github.com/sqlalchemy/alembic/issues/425)에서 도입된 시간대 기능에서 리비전 파일의 생성 날짜를 계산할 때, 모두 대문자가 아니라 대소문자가 섞인 시간대 이름을 수용하도록 버그를 수정했습니다. Nils Philippsen님이 풀 리퀘스트를 제공했습니다.

## 0.9.4

릴리스: July 31, 2017

### bug

- **[bug] [runtime]**

  `alembic stamp` 명령을 사용해 여러 브랜치에서 공통 분기점으로 내려가는 드문 경우를 수용하기 위해, 새로운 [`EnvironmentContext.configure.on_version_apply`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.on_version_apply "alembic.runtime.environment.EnvironmentContext.configure") API에 추가 어트리뷰트 `MigrationInfo.up_revision_ids`를 추가했습니다. 이 한 가지 경우에는 여러 “up” 리비전이 존재합니다.

## 0.9.3

릴리스: July 6, 2017

### feature

- **[feature] [runtime]**

  데이터베이스에 대해 개별 업그레이드, 다운그레이드 또는 스탬프 작업이 진행될 때마다 사용자 정의 코드를 호출할 수 있게 하는 새로운 콜백 훅 [`EnvironmentContext.configure.on_version_apply`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.on_version_apply "alembic.runtime.environment.EnvironmentContext.configure")를 추가했습니다. John Passaro님이 풀 리퀘스트를 제공했습니다.

### bug

- **[bug] [autogenerate]**

  `Variant` 데이터 타입의 자동 생성 비교가 `Variant`의 “기본” 구현에 대해 방언 수준 타입과 비교하지 않아, 데이터베이스와 테이블 메타데이터 사이에서 타입이 변경된 것으로 반환하던 버그를 수정했습니다.

  참고: [#433](https://github.com/sqlalchemy/alembic/issues/433)
- **[bug] [tests]**

  Postgresql exclude 제약 조건과 관련된 특정 버그가 수정된 1.0.10 버전 이전의 SQLAlchemy 1.0.x 시리즈에서 단위 테스트가 올바르게 실행되도록 수정했습니다.

  참고: [#431](https://github.com/sqlalchemy/alembic/issues/431)

## 0.9.2

릴리스: May 18, 2017

### feature

- **[feature] [commands]**

  새로운 구성 옵션 `timezone`을 추가했습니다. 이는 문자열로 된 시간대 이름이며, 리비전 파일 안에 렌더링되고 리비전 파일 이름을 생성하는 데 사용되는 `file_template`에서도 사용할 수 있는 생성 날짜 타임스탬프에 적용됩니다. 이 변경으로 `python-dateutil` 패키지가 의존성으로 추가된다는 점에 유의하십시오.

  참고: [#425](https://github.com/sqlalchemy/alembic/issues/425)

### bug

- **[bug] [mssql]**

  대상 테이블이 원격 스키마에 있을 때 SQL Server용 [`Operations.rename_table()`](ops.md#alembic.operations.Operations.rename_table "alembic.operations.Operations.rename_table")을 바로잡아, “새 이름” 인수에서 스키마 이름이 생략되도록 했습니다.

  참고: [#429](https://github.com/sqlalchemy/alembic/issues/429)
- **[bug] [autogenerate]**

  이제 자동 생성 비교 방식은 식별자 이름이 너무 길어 이름이 동적으로 잘리는 경우, SQLAlchemy의 DDL 컴파일러가 `Index` 객체의 이름에 적용하는 이름 잘라내기 규칙을 고려합니다. 식별자 잘라내기는 결정적이므로, 메타데이터 이름에 동일한 규칙을 적용하면 데이터베이스에서 가져온 이름과 올바르게 비교할 수 있습니다.

  참고: [#421](https://github.com/sqlalchemy/alembic/issues/421)

### misc

- **[bug environment]**

  [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")이 아닌 객체가 [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")에 전달되면 경고가 표시됩니다. [`Engine`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Engine "(SQLAlchemy v2.1에서)")이 전달되는 경우, 일부 사용자가 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")이 아닌 [`Engine`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Engine "(SQLAlchemy v2.1에서)")을 전달하는 것으로 보이므로, 0.9.0 버전에서 도입된 “트랜잭션 중” 검사는 어트리뷰트 오류가 발생해도 작동하도록 완화되었습니다.

  참고: [#419](https://github.com/sqlalchemy/alembic/issues/419)

## 0.9.1

릴리스: March 1, 2017

### bug

- **[bug] [commands]**

  컨텍스트가 제공하는 것과 별개의 바깥 트랜잭션을 사용하는 env.py 스크립트를 수용하기 위해 [#369](https://github.com/sqlalchemy/alembic/issues/369) 버그 수정을 조정하여, 이 시나리오에서 “트랜잭션을 커밋하지 않음” 검사가 작동하지 않도록 했습니다.

  참고: [#369](https://github.com/sqlalchemy/alembic/issues/369), [#417](https://github.com/sqlalchemy/alembic/issues/417)

## 0.9.0

릴리스: February 28, 2017

### feature

- **[feature] [autogenerate]**

  [`EnvironmentContext.configure.target_metadata`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.target_metadata "alembic.runtime.environment.EnvironmentContext.configure") 매개변수는 이제 단일 `MetaData` 객체 대신 `MetaData` 객체의 시퀀스로도 지정할 수 있습니다. 자동 생성 과정은 `MetaData` 객체의 시퀀스를 순서대로 처리합니다.

  참고: [#38](https://github.com/sqlalchemy/alembic/issues/38)
- **[feature] [autogenerate]**

  [`command.revision()`](api/commands.md#alembic.command.revision "alembic.command.revision") API 호출에 키워드 인수 `process_revision_directives`를 추가했습니다. 이 함수는 환경 수준의 [`EnvironmentContext.configure.process_revision_directives`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure")와 동일한 역할을 하며, 명령을 API로 사용할 때 임시 지시어 처리 함수를 끼워 넣을 수 있게 합니다. 이 함수는 무엇보다도 완전한 [`MigrationScript`](api/operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조를 배치하는 데 사용할 수 있습니다.
- **[feature] [postgresql]**

  작업 지시어 `Operations.create_exclude_constraints()`와 `Table`에 있는 `ExcludeConstraint` 객체에 대한 자동 생성 렌더링 지원을 포함하여 Postgresql EXCLUDE 제약 조건 지원을 추가했습니다. SQLAlchemy Postgresql 방언이 아직 EXCLUDE 제약 조건의 리플렉션을 지원하지 않으므로, 기존 테이블에 추가되거나 기존 테이블에서 제거된 EXCLUDE 제약 조건에 대한 자동 생성 감지는 구현되어 있지 **않습니다**.

  또한 자동 생성 동작 중에 알 수 없는 제약 조건 타입을 만나면 이제 예외를 발생시키는 대신 경고합니다.

  참고: [#412](https://github.com/sqlalchemy/alembic/issues/412)

### bug

- **[bug] [commands]**

  백엔드 데이터베이스나 환경 옵션이 transactional_ddl을 False로 지정한 상태에서, 마이그레이션 파일이 데이터베이스 트랜잭션을 열고 닫기/커밋/롤백을 하지 않으면 이제 [`CommandError`](api/exceptions.md#alembic.util.exc.CommandError "alembic.util.exc.CommandError") 예외가 발생합니다. transactional_ddl을 사용하지 않을 때 Alembic은 어떤 트랜잭션도 닫지 않으므로, 마이그레이션 파일이 연 트랜잭션 때문에 이후 마이그레이션의 적용이 실패하게 됩니다.

  참고: [#369](https://github.com/sqlalchemy/alembic/issues/369)
- **[bug] [autogenerate] [mysql]**

  이제 원본 열이 `autoincrement=True` 플래그를 True로 설정해야 함을 나타내면 [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column") 작업 안에서 이 플래그가 렌더링됩니다. “auto” 기본 옵션은 SQLAlchemy 1.1에서 새로 생긴 것이므로 이 동작은 설치된 SQLAlchemy 버전에 따라 달라집니다. 원본 열이 autoincrement를 True 또는 “auto”로 나타내는 경우, 원래 열이 문맥상 “autoincrement” 키워드를 가져야 함을 나타내면 플래그가 True로 렌더링되며, 원본 열이 이를 명시적으로 False로 설정한 경우에도 렌더링됩니다. 이 동작은 MySQL에서 열이 완전히 다시 생성되므로 이 백엔드에서 AUTO_INCREMENT 플래그를 보존하기 위한 것입니다. 이 플래그는 백엔드 간에 이식할 수 없으므로 열의 “autoincrement” 상태를 변경하는 것은 지원하지 **않는다는** 점에 유의하십시오.

  참고: [#413](https://github.com/sqlalchemy/alembic/issues/413)
- **[bug] [postgresql]**

  SQLAlchemy 1.1에서 렌더링되는 Postgresql JSON/JSONB 타입이 `Text()` 타입을 기본값으로 하는 “astext_type” 인수를 모듈 접두사 없이 렌더링하던 버그를 수정했습니다. 이는 [#85](https://github.com/sqlalchemy/alembic/issues/85)에서 수정된 ARRAY 문제와 비슷합니다.

  참고: [#411](https://github.com/sqlalchemy/alembic/issues/411)
- **[bug] [postgresql]**

  Postgresql ARRAY 타입이 내부 타입에 대한 임포트 접두사를 렌더링하지 않던 버그를 수정했습니다. 또한 사용자 정의 렌더러가 외부 타입뿐만 아니라 내부 타입에도 적용됩니다. Paul Brackin님이 풀 리퀘스트를 제공했습니다.

  참고: [#85](https://github.com/sqlalchemy/alembic/issues/85)
- **[bug] [operations]**

  외래 키가 다른 스키마에 있는 같은 이름의 테이블을 참조하면 내부 테이블 표현이 제대로 생성되지 않던 `ops.create_foreign_key()`의 버그를 수정했습니다. Konstantin Lebedev님이 풀 리퀘스트를 제공했습니다.

## 0.8.10

릴리스: January 17, 2017

### bug

- **[bug] [versioning]**

  alembic_version 테이블은 이제 처음 생성될 때 “version_num” 열에 기본 키 제약 조건을 설정하여, 기본 키가 없는 테이블을 지원하지 않는 데이터베이스 엔진에 맞춥니다. 이 동작은 [`EnvironmentContext.configure.version_table_pk`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.version_table_pk "alembic.runtime.environment.EnvironmentContext.configure") 매개변수로 제어할 수 있습니다. 이 변경은 alembic_version 테이블의 최초 생성에만 적용되며, 이미 존재하는 alembic_version 테이블에는 영향을 주지 않는다는 점에 유의하십시오.

  참고: [#406](https://github.com/sqlalchemy/alembic/issues/406)
- **[bug] [batch]**

  기본 키 제약 조건에 대해 `batch_op.drop_constraint()`를 수행하면 열에서 “primary_key” 플래그가 제거되지 않아 제약 조건이 다시 생성되던 버그를 수정했습니다.

  참고: [#402](https://github.com/sqlalchemy/alembic/issues/402)
- **[bug] [autogenerate] [oracle]**

  실제로는 고유 인덱스인 MySQL 고유 제약 조건을 감지하기 위해 [#276](https://github.com/sqlalchemy/alembic/issues/276)에서 원래 추가된 로직을, SQLAlchemy 1.0 이상 버전에서 이러한 동작을 하는 모든 방언에 대해 일반화하도록 조정했습니다. 이는 Oracle의 고유 제약 조건 리플렉션에 대한 향후 SQLAlchemy 지원을 허용하기 위한 것입니다. Oracle에도 “고유 제약 조건”이라는 전용 개념이 없으며 대신 고유 인덱스를 설정합니다.
- **[bug] [versioning]**

  Emacs 편집기가 생성하는 `.#<name>.py` 형식의 Python 파일에 대한 파일 무시 규칙을 추가했습니다. Markus Mattes님이 풀 리퀘스트를 제공했습니다.

  참고: [#356](https://github.com/sqlalchemy/alembic/issues/356)

## 0.8.9

릴리스: November 28, 2016

### bug

- **[bug] [autogenerate]**

  생성된 주석이 샵 기호 하나로 시작하여 flake8을 만족시키도록 script.py.mako 템플릿의 “please adjust!” 주석을 조정했습니다.

  참고: [#393](https://github.com/sqlalchemy/alembic/issues/393)
- **[bug] [batch]**

  배치 모드는 `type_`이 주어지더라도 기본 타입 친화성(affinity)이 기존 타입의 것과 일치하면 데이터를 복사할 때 CAST()를 사용하지 않습니다. 이는 사용자가 다른 이유로 중복된 `type_`을 추가해야 하는 경우에, 데이터가 잘리는 결과를 낳는 SQLite의 TIMESTAMP CAST를 피하기 위한 것입니다.

  참고: [#391](https://github.com/sqlalchemy/alembic/issues/391)
- **[bug] [autogenerate]**

  생성된 마이그레이션의 기본 템플릿에 적절한 공백을 추가하여 pep8 개선을 이어 갔습니다. Markus Mattes님이 풀 리퀘스트를 제공했습니다.

  참고: [#393](https://github.com/sqlalchemy/alembic/issues/393)
- **[bug] [revisioning]**

  리비전 파일을 읽을 때 동일한 파일이 두 번 읽히는지 감지하는 추가 검사를 넣었습니다. 이는 version_locations에 같은 디렉터리나 그에 해당하는 심볼릭 링크가 두 번 이상 있으면 발생할 수 있습니다. 이제 경고가 표시되고 해당 파일은 건너뜁니다. Jiri Kuncar님이 풀 리퀘스트를 제공했습니다.
- **[bug] [autogenerate]**

  타입 데코레이터의 기본 “impl”과 크게 다른 방언별 타입을 `TypeDecorator.load_dialect_impl()`을 통해 반환하는 사용자 정의 TypeDecorator를 사용하면 자동 생성 중에 올바르게 비교되지 않던 버그를 수정했습니다.

  참고: [#395](https://github.com/sqlalchemy/alembic/issues/395)
- **[bug] [autogenerate] [postgresql]**

  Postgresql의 “함수형 인덱스 건너뛰기” 동작에서, ASC/DESC로 끝나는 함수형 인덱스가 자동 생성에서 비교할 수 없는 것으로 감지되지 않아 자동 생성된 파일에 중복 정의가 생기던 버그를 수정했습니다.

  참고: [#392](https://github.com/sqlalchemy/alembic/issues/392)
- **[bug] [versioning]**

  `--sql` 모드가 있을 때 “base:head”에서와 같은 “base” 지정자를 명시적으로 사용할 수 없던 버그를 수정했습니다.

## 0.8.8

릴리스: September 12, 2016

### feature

- **[feature] [operations] [postgresql]**

  Postgresql의 ALTER COLUMN 작업에 USING 절 지원을 추가했습니다. `op.alter_column.postgresql_using` 매개변수를 통해 지원됩니다. Frazer McLean님이 풀 리퀘스트를 제공했습니다.

  참고: [#292](https://github.com/sqlalchemy/alembic/issues/292)
- **[feature] [autogenerate]**

  타입 비교가 활성화된 자동 생성은 DateTime 타입 간의 timezone 설정 변경을 감지합니다. David Szotten님이 풀 리퀘스트를 제공했습니다.

### misc

- **[autogenerate]**

  기본 script.py.mako의 임포트는 이제 맨 위에 있어 flake8 편집기가 기본적으로 불평하지 않습니다. Guilherme Mansur님이 PR을 제공했습니다.

## 0.8.7

릴리스: July 26, 2016

### bug

- **[bug] [versioning]**

  이미 존재하는 브랜치의 헤드로 업그레이드할 때, 그 헤드가 함께 업그레이드되는 다른 브랜치의 의존성이기도 한 경우에만 리비전 시스템이 이를 잘못된 방향으로 가려는 것으로 간주하여 실패하던 버그를 수정했습니다. 순서가 맞지 않는 같은 브랜치의 리비전과 형제 브랜치를 따라 이동하는 것을 구분하도록 이 검사를 개선했습니다.

  참고: [#336](https://github.com/sqlalchemy/alembic/issues/336)
- **[bug] [versioning]**

  다른 브랜치에 있는 버전의 의존성인 버전으로, 그 의존하는 버전을 함께 제거할 필요 *없이* 다운그레이드할 수 있도록 다운그레이드 시의 버전 순회를 조정했습니다. 이전에는 대상 버전이 정상적인 상위 리비전과 의존성 모두에 대한 “병합 지점”으로 간주되었습니다. 이는 의존성이 있는 브랜치의 처리를 전반적으로 개선하기 위해 [#377](https://github.com/sqlalchemy/alembic/issues/377) 및 [#378](https://github.com/sqlalchemy/alembic/issues/378)의 변경과 통합됩니다.

  참고: [#379](https://github.com/sqlalchemy/alembic/issues/379)
- **[bug] [versioning]**

  다른 브랜치의 의존성이기도 한 버전으로의 다운그레이드가 실패하던 버그를 수정했습니다. 실제로는 업데이트할 수 있는 병합 지점의 반대편이 없는데도 시스템이 이를 병합 지점의 “병합 해제”로 처리하려고 했기 때문입니다.

  참고: [#377](https://github.com/sqlalchemy/alembic/issues/377)
- **[bug] [versioning]**

  ”alembic current” 명령이, 이미 적용된 다른 브랜치에 있는 버전의 의존성이기도 한 리비전을 현재 헤드로 표시하지 않던 버그를 수정했습니다. alembic_version 테이블에 나열된 최상위 버전에서 다른 브랜치의 “암시된” 버전을 추출하는 추가 로직이 들어갔습니다.

  참고: [#378](https://github.com/sqlalchemy/alembic/issues/378)
- **[bug] [versioning]**

  스크립트에 여러 의존성이 있으면 Script 객체의 repr() 또는 str()이 실패하던 버그를 수정했습니다.
- **[bug] [autogenerate]**

  DB 연결이 기본 스키마를 “None”으로 보내는 경우, include_schemas가 설정되어 있으면 이 “None”이 검사할 스키마 목록에서 제거되던 자동 생성 버그를 수정했습니다. 이는 SQLite에서 include_schemas를 사용하는 경우에 영향을 줄 수 있었습니다.
- **[bug] [batch]**

  SQLAlchemy 1.1이 이제 CHECK 제약 조건을 리플렉션하는 점을 수용하기 위해, 리플렉션된 CHECK 제약 조건에 대한 배치 처리를 약간 조정했습니다. 배치 모드는 여전히 리플렉션된 테이블의 CHECK 제약 조건을 지원하지 않습니다. Boolean 같은 타입이 생성한 것과 쉽게 구별할 수 없기 때문입니다.

## 0.8.6

릴리스: April 14, 2016

### bug

- **[bug] [commands]**

  Mako 렌더링 단계 안에서 발생하는 오류는 이제 다른 실패 사례처럼 가로채어 CommandError로 발생시킵니다. Mako 예외 자체는 템플릿 줄 형식을 사용하여 임시 파일에 기록되며, 그 파일의 이름은 예외 메시지에 표시됩니다.

  참고: [#367](https://github.com/sqlalchemy/alembic/issues/367)
- **[bug] [postgresql]**

  기본값을 실제로 실행해 보기 전에 먼저 기본값의 텍스트가 원본과 동일한지 확인하도록 Postgresql 서버 기본값 비교를 수정했습니다. 이는 uuid 함수처럼 매번 새 값을 생성하는 기본값 생성 함수를 수용합니다.

  참고: [#365](https://github.com/sqlalchemy/alembic/issues/365)
- **[bug] [batch]**

  0.8.4 버전의 [#338](https://github.com/sqlalchemy/alembic/issues/338) 수정으로 인해 배치 모드에서 서버 기본값을 더 이상 삭제할 수 없게 된 버그를 수정했습니다. Martin Domke님이 풀 리퀘스트를 제공했습니다.

  참고: [#361](https://github.com/sqlalchemy/alembic/issues/361)
- **[bug] [batch] [mssql]**

  배치 블록에서 실행할 때 drop_column()의 SQL Server 인수가 전파되지 않던 버그를 수정했습니다. Michal Petrucha님이 풀 리퀘스트를 제공했습니다.

## 0.8.5

릴리스: March 9, 2016

### bug

- **[bug] [autogenerate]**

  자동 생성에서 `PrimaryKeyConstraint`에 렌더링되는 열이 이름이 아닌 열의 “key”를 부적절하게 렌더링하던 버그를 수정했습니다. Jesse Dhillon님이 풀 리퀘스트를 제공했습니다.

  참고: [#335](https://github.com/sqlalchemy/alembic/issues/335)
- **[bug] [batch]**

  제약 조건을 생성하는 “스키마” 타입, 특히 CHECK 제약 조건을 생성하는 `Boolean` 데이터 타입에 대한 배치 마이그레이션 지원을 바로잡았습니다. 이전에는 이 타입을 사용하는 열 변경 작업이, 이 타입에서 변경할 때와 이 타입으로 변경할 때 모두 CHECK 제약 조건을 올바르게 수용하지 못했습니다. 전자의 경우 작업이 완전히 실패했고, 후자의 경우 CHECK 제약 조건이 생성되지 않았습니다. 이 두 문제가 모두 바로잡혔습니다.

  참고: [#354](https://github.com/sqlalchemy/alembic/issues/354)
- **[bug] [mysql]**

  `Boolean` 같은 스키마 타입을 스키마 타입이 아닌 타입으로 변경하면 MySQL 방언에서 `NotImplementedError`를 발생시키는 제약 조건 삭제 작업이 실행되었습니다. 이제 제약 조건이 스키마 타입에서 비롯된 경우 이 제약 조건 삭제 작업을 건너뜁니다.

  참고: [#355](https://github.com/sqlalchemy/alembic/issues/355)

## 0.8.4

릴리스: December 15, 2015

### feature

- **[feature] [versioning]**

  해시 ID 생성 함수를 크게 개선했습니다. 이 함수는 어떤 이유에서인지 uuid4()에 대해 어색한 산술 공식을 사용하여 숫자 1-4로 시작하는 경향이 있는 값을 만들어 냈습니다. 이를 고른 분포를 제공하는 단순한 부분 문자열 방식으로 교체했습니다. Antti Haapala님이 풀 리퀘스트를 제공했습니다.
- **[feature] [autogenerate]**

  [`ExecuteSQLOp`](api/operations.md#alembic.operations.ops.ExecuteSQLOp "alembic.operations.ops.ExecuteSQLOp") 작업 객체에 대한 자동 생성 렌더러를 추가했습니다. 일반 SQL 문자열이 주어진 경우에만 렌더링하며, 그렇지 않으면 NotImplementedError 예외를 발생시킵니다. SQL을 직접 실행하는 것이 포함된 사용자 정의 자동 생성 시퀀스에 도움이 될 수 있습니다. Jacob Magnusson님이 풀 리퀘스트를 제공했습니다.

### bug

- **[bug] [batch]**

  배치 모드는 자기 참조 FOREIGN KEY 제약 조건을 `_alembic_batch_temp`가 아닌 최종 테이블 이름을 사용해 생성합니다. 테이블 이름이 `_alembic_batch_temp`에서 원래 이름으로 다시 변경되면, FK는 이제 올바른 이름을 가리킵니다. 참조 무결성이 강제되는 경우(예: SQLite “PRAGMA FOREIGN_KEYS=ON”)에는 원래 테이블이 삭제된 다음 새 테이블의 이름이 그 이름으로 변경되므로 작동하지 **않습니다**. 그러나 이는 이제 **다른** 테이블의 외래 키 제약 조건이 배치 모드에서 이미 작동하는 방식과 일관됩니다. 이들도 참조 무결성이 활성화되어 있으면 어차피 배치 모드를 지원하지 않습니다.

  참고: [#345](https://github.com/sqlalchemy/alembic/issues/345)
- **[bug] [autogenerate]**

  `Integer`, `BigInteger`, `SmallInteger` 타입과 방언별 타입을 구별하는 타입 수준 비교기를 추가했습니다. 이들은 모두 “Integer” 친화성을 가지므로 이전에는 모두 동일한 것으로 비교되었습니다.

  참고: [#341](https://github.com/sqlalchemy/alembic/issues/341)
- **[bug] [batch]**

  배치 모드에서 `alter_column()`의 `server_default` 매개변수가 올바르게 작동하지 않던 버그를 수정했습니다.

  참고: [#338](https://github.com/sqlalchemy/alembic/issues/338)
- **[bug] [autogenerate]**

  원본 `Index`에 있는 `Column` 객체가 테이블로 한정되어 렌더링되지 않도록, 즉 열 이름만 단독으로 렌더링되도록 인덱스 표현식의 렌더링을 조정했습니다. 여기서 테이블로 한정된 이름은 Postgresql 같은 시스템에서 실패하고 있었습니다.

  참고: [#337](https://github.com/sqlalchemy/alembic/issues/337)

## 0.8.3

릴리스: October 16, 2015

### bug

- **[bug] [autogenerate]**

  자동 생성 컨텍스트의 “imports” 딕셔너리 멤버가 제거된 0.8 회귀를 수정했습니다. 이 컬렉션은 “render custom type” 문서에 새 임포트를 추가하는 곳으로 문서화되어 있습니다. 이 멤버는 이제 [`AutogenContext.imports`](api/autogenerate.md#alembic.autogenerate.api.AutogenContext.imports "alembic.autogenerate.api.AutogenContext.imports")로 불리며 문서도 바로잡았습니다.

  참고: [#332](https://github.com/sqlalchemy/alembic/issues/332)
- **[bug] [batch]**

  기존 인덱스가 있는 테이블이 새 테이블에 같은 이름의 동일한 인덱스를 생성하던 배치 모드의 버그를 수정했습니다. SQLite에서는 인덱스 이름이 전역 네임스페이스에 있으므로 이름 충돌이 발생했습니다. 배치 모드는 이제 전체 테이블 전송 작업이 완료될 때까지 기존 인덱스와 새 인덱스의 생성을 모두 미룹니다. 이는 INSERT from SELECT 구간 동안 이 인덱스들이 더 이상 적용되지 않는다는 뜻이기도 합니다. 인덱스는 이후 한 단계로 적용됩니다.

  참고: [#333](https://github.com/sqlalchemy/alembic/issues/333)
- **[bug] [tests]**

  아직 설치되어 있지 않더라도 테스트 명령의 -n 플래그가 작동하도록 “pytest-xdist”를 tox 의존성으로 추가했습니다. Julien Danjou님이 풀 리퀘스트를 제공했습니다.
- **[bug] [autogenerate] [postgresql]**

  Python 유니코드 리터럴로 구성된 모델 측 기본값이 `repr()`의 “u” 문자를 비교에 사용되는 SQL로 누출하여 유효하지 않은 SQL 표현식을 만들던 PG 서버 기본값 비교 문제를 수정했습니다. 이는 현재 PG의 서버 측 비교 기능이 일반 문자열 기본값의 따옴표로 묶인 버전을 얻기 위해 자동 생성의 Python 렌더링 기능을 재활용하기 때문입니다.

  참고: [#324](https://github.com/sqlalchemy/alembic/issues/324)

## 0.8.2

릴리스: August 25, 2015

### bug

- **[bug] [autogenerate]**

  MySQL이 “RESTRICT” 옵션을 기본값으로 간주하여 데이터베이스에서 값이 보고되지 않는 점에 대해, 새로운 외래 키 옵션 감지 기능에 우회 처리를 추가했습니다. MySQL impl은 이제 모델은 RESTRICT를 보고하지만 데이터베이스는 아무것도 보고하지 않는 경우를 보정합니다. 기본 FK 비교에도 비슷한 규칙이 있어, 기본 “NO ACTION” 설정이 모델에는 있지만 데이터베이스가 반드시 보고하지는 않는 경우나 그 반대의 경우를 수용합니다.

  참고: [#321](https://github.com/sqlalchemy/alembic/issues/321)

## 0.8.1

릴리스: August 22, 2015

### feature

- **[feature] [autogenerate]**

  사용자 정의 [`EnvironmentContext.configure.process_revision_directives`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure") 훅은 이제 `--autogenerate` 플래그가 False일 때도 Python 코드로 생성될 op 지시어를 [`UpgradeOps`](api/operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 및 [`DowngradeOps`](api/operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 컨테이너 안에 생성할 수 있습니다. `revision_environment=True`이면 “오프라인” 모드에서도 전체 렌더링 작업이 실행됩니다.
- **[feature] [autogenerate]**

  리플렉션에서 이를 지원하는 SQLAlchemy 백엔드(SQLAlchemy 1.0.8 기준으로 현재 Postgresql은 네 가지 모두, MySQL은 `ondelete`와 `onupdate`만)에서 `ForeignKeyConstraint` 객체의 `ondelete`, `onupdate`, `initially`, `deferrable` 어트리뷰트 변경을 자동 생성이 감지하는 지원을 구현했습니다. 이러한 값을 수정하는 제약 조건 객체는 “차이”로 보고되며, 수정된 값을 가진 제약 조건의 삭제/생성으로 나타납니다. 이러한 어트리뷰트를 리플렉션하지 않는 백엔드(SQLA 1.0.8 기준으로 SQLite, Oracle, SQL Server 등)에서는 해당 필드가 무시됩니다.

  참고: [#317](https://github.com/sqlalchemy/alembic/issues/317)

### bug

- **[bug] [autogenerate]**

  ”existing_type” 필드가 없을 때도 [`ops.AlterColumnOp`](api/operations.md#alembic.operations.ops.AlterColumnOp "alembic.operations.ops.AlterColumnOp") 객체의 렌더링 작업이 성공하도록 바로잡았습니다.
- **[bug] [autogenerate]**

  ”multidb” 환경 템플릿이 출력 템플릿에 대해 독립적인 마이그레이션 스크립트 세그먼트를 만들지 못하던 0.8의 회귀를 수정했습니다. 이는 0.8의 스크립트 렌더링 시스템 재편성 때문이었습니다. 이 변경을 수용하기 위해, [`MigrationContext.run_migrations()`](api/runtime.md#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")가 여러 번 호출되는 경우 [`MigrationScript`](api/operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 구조는 [`MigrationScript.upgrade_ops`](api/operations.md#alembic.operations.ops.MigrationScript.upgrade_ops "alembic.operations.ops.MigrationScript.upgrade_ops") 및 [`MigrationScript.downgrade_ops`](api/operations.md#alembic.operations.ops.MigrationScript.downgrade_ops "alembic.operations.ops.MigrationScript.downgrade_ops") 어트리뷰트에 대해 리스트를 만듭니다. 각 [`UpgradeOps`](api/operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 및 [`DowngradeOps`](api/operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 인스턴스는 자체 `upgrade_token`과 `downgrade_token`을 추적하며, 각각 개별적으로 렌더링됩니다.

  더 보기

  [여러 엔진 / run_migrations() 호출을 사용한 리비전 생성](api/autogenerate.md#autogen-customizing-multiengine-revision) - [`MigrationContext.run_migrations()`](api/runtime.md#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")가 여러 번 호출될 때 [`EnvironmentContext.configure.process_revision_directives`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure") 매개변수가 작동하는 방식에 대한 추가 세부 정보.

  참고: [#318](https://github.com/sqlalchemy/alembic/issues/318)

## 0.8.0

릴리스: August 12, 2015

### feature

- **[feature] [commands]**

  새로운 명령 `alembic edit`를 추가했습니다. 이 명령은 `alembic show`와 동일한 인수를 받지만, 대상 스크립트 파일을 $EDITOR 안에서 실행합니다. 플랫폼 전반에서 합리적인 기본 동작으로 $EDITOR를 쉽게 처리하기 위해 `python-editor` 라이브러리를 사용합니다. Michel Albert님이 풀 리퀘스트를 제공했습니다.
- **[feature] [commands]**

  `alembic revision` 명령에 여러 번 지정할 수 있는 새 인수 `--depends-on`을 추가하여, 나중에 파일을 편집할 필요 없이 명령줄 수준에서 `depends_on`을 설정할 수 있게 했습니다. `depends_on` 식별자는 명령줄에서나 마이그레이션 파일 안에서 직접 브랜치 이름으로 지정할 수도 있습니다. 명령줄에서는 값을 부분 리비전 번호로 지정할 수 있으며, 출력 파일에서 전체 리비전 번호로 해석됩니다.

  참고: [#311](https://github.com/sqlalchemy/alembic/issues/311)
- **[feature] [tests]**

  ”python setup.py test”를 통한 기본 테스트 실행기는 이제 py.test입니다. nose는 여전히 run_tests.py를 통해 작동합니다.
- **[feature] [operations]**

  Alembic 작업의 내부 시스템이 이제 확장 가능한 작업 객체 시스템을 기반으로 하도록 재작업되었습니다. 새 작업을 `op.` 네임스페이스에 추가할 수 있으며, 사용자 정의 자동 생성 방식에서도 사용할 수 있습니다.

  더 보기

  [작업 플러그인](api/operations.md#operation-plugins)

  참고: [#302](https://github.com/sqlalchemy/alembic/issues/302)
- **[feature] [autogenerate]**

  자동 생성의 내부 시스템이 [#302](https://github.com/sqlalchemy/alembic/issues/302)에 있는 확장 가능한 작업 객체 시스템을 기반으로 하도록 재작업되었습니다. 이 변경의 일부로, 자동 생성은 이제 작성할 마이그레이션 스크립트의 목록과 그 안의 모든 Python 코드를 렌더링할 작업 객체를 나타내는 완전한 객체 그래프를 만듭니다. 새로운 훅 [`EnvironmentContext.configure.process_revision_directives`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure")를 사용하면 최종 사용자 코드가 자동 생성이 할 일을 완전히 사용자 정의할 수 있으며, 여기에는 수행할 Python 단계의 전체 조작뿐만 아니라 어떤 파일을 어디에 작성할지도 포함됩니다. 또한 자동 생성은 이제 비교되고 스크립트로 렌더링되는 데이터베이스 객체에 관해서도 확장할 수 있습니다. 새로운 작업 지시어를 일련의 훅에 등록하여 사용자 정의 데이터베이스/모델 비교 함수를 실행하고 새 작업 지시어를 자동 생성 스크립트로 렌더링할 수도 있습니다.

  더 보기

  [자동 생성](api/autogenerate.md#alembic-autogenerate-toplevel)

  참고: [#301](https://github.com/sqlalchemy/alembic/issues/301), [#306](https://github.com/sqlalchemy/alembic/issues/306)

### bug

- **[bug] [batch]**

  배치 모드에서 `batch_op.create_foreign_key()` 지시어가 인수 목록에 원본 테이블과 스키마 이름을 포함한 채 잘못 렌더링되던 버그를 수정했습니다.

  참고: [#315](https://github.com/sqlalchemy/alembic/issues/315)
- **[bug] [versioning]**

  alembic_version에 중복된 리비전이 들어 있는 잘못된 경우에 일부 명령이 버전 이력을 올바르게 처리하지 못하고 KeyError로 끝나던 버그를 수정했습니다. 이 수정으로 버전 관리 로직은 진행될 수 있지만, 나중에 alembic_version 테이블을 업데이트하려고 하면 명확한 오류가 표시됩니다.

  참고: [#314](https://github.com/sqlalchemy/alembic/issues/314)

### misc

- **[change] [operations]**

  [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 네임스페이스 안의 메서드 전반에서 더 명확하고 일관되도록 여러 위치 인수 이름을 변경했습니다. 가장 흔한 형태의 이름 변경은 이전에 `name`이라는 이름을 사용하던 곳에 이제 설명적인 이름인 `constraint_name`과 `table_name`을 사용하는 것입니다. 이는 [`alembic.operations.ops`](api/operations.md#module-alembic.operations.ops "alembic.operations.ops")에 있는, 새로 모듈화되고 확장 가능한 작업 객체 시스템을 지원하기 위한 것입니다. `alembic.op` 네임스페이스 전반에 인수 변환 계층이 마련되어 있어, 이전 이름을 사용하는 이름 있는 인수 호출 방식도 새 이름으로 투명하게 변환되어 계속 작동하며 경고도 표시됩니다. 이 점과 더불어 이러한 인수가 어차피 위치 인수이고 보통 명시적 이름으로 전달되지 않는다는 사실 덕분에, 대다수의 애플리케이션은 이 변경의 영향을 받지 않을 것입니다. 영향을 받는 *유일한* 애플리케이션은 다음과 같습니다:

  1. `alembic.op` 네임스페이스를 호출하는 대신 어떤 식으로든 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체를 직접 사용하고,
  2. 0.7.6 기준으로 흔히 `name`이라는 이름이었던 `table_name`, `constraint_name` 등의 위치 인수에 이름 있는 키워드 인수를 사용하여 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations")의 메서드를 호출하는 애플리케이션.
  3. 최근 추가된 [`BatchOperations`](ops.md#alembic.operations.BatchOperations "alembic.operations.BatchOperations") 객체에 위치 인수 대신 이름 있는 키워드 인수를 사용하는 모든 애플리케이션도 영향을 받을 수 있습니다.

  이름 변경은 0.8.0의 “versionchanged”로 문서화되어 있습니다:

  - [`BatchOperations.create_check_constraint()`](ops.md#alembic.operations.BatchOperations.create_check_constraint "alembic.operations.BatchOperations.create_check_constraint")
  - [`BatchOperations.create_foreign_key()`](ops.md#alembic.operations.BatchOperations.create_foreign_key "alembic.operations.BatchOperations.create_foreign_key")
  - [`BatchOperations.create_index()`](ops.md#alembic.operations.BatchOperations.create_index "alembic.operations.BatchOperations.create_index")
  - [`BatchOperations.create_unique_constraint()`](ops.md#alembic.operations.BatchOperations.create_unique_constraint "alembic.operations.BatchOperations.create_unique_constraint")
  - [`BatchOperations.drop_constraint()`](ops.md#alembic.operations.BatchOperations.drop_constraint "alembic.operations.BatchOperations.drop_constraint")
  - [`BatchOperations.drop_index()`](ops.md#alembic.operations.BatchOperations.drop_index "alembic.operations.BatchOperations.drop_index")
  - [`Operations.create_check_constraint()`](ops.md#alembic.operations.Operations.create_check_constraint "alembic.operations.Operations.create_check_constraint")
  - [`Operations.create_foreign_key()`](ops.md#alembic.operations.Operations.create_foreign_key "alembic.operations.Operations.create_foreign_key")
  - [`Operations.create_primary_key()`](ops.md#alembic.operations.Operations.create_primary_key "alembic.operations.Operations.create_primary_key")
  - [`Operations.create_index()`](ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index")
  - [`Operations.create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table")
  - [`Operations.create_unique_constraint()`](ops.md#alembic.operations.Operations.create_unique_constraint "alembic.operations.Operations.create_unique_constraint")
  - [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint")
  - [`Operations.drop_index()`](ops.md#alembic.operations.Operations.drop_index "alembic.operations.Operations.drop_index")
  - [`Operations.drop_table()`](ops.md#alembic.operations.Operations.drop_table "alembic.operations.Operations.drop_table")

## 0.7.7

릴리스: July 22, 2015

### feature

- **[feature] [batch]**

  [`BatchOperations.create_primary_key()`](ops.md#alembic.operations.BatchOperations.create_primary_key "alembic.operations.BatchOperations.create_primary_key")와 [`BatchOperations.create_check_constraint()`](ops.md#alembic.operations.BatchOperations.create_check_constraint "alembic.operations.BatchOperations.create_check_constraint") 지원을 구현했습니다. 또한 “mysql_engine” 키워드 인수 같은 테이블 키워드 인수가 원래의 리플렉션된 테이블에서 복사됩니다.

  참고: [#305](https://github.com/sqlalchemy/alembic/issues/305)

### bug

- **[bug] [versioning]**

  복잡하게 이어지는 분기/병합이 있을 때 중복 노드를 처리하는 반복 알고리즘이 수백만 사이클 동안 느려지던 심각한 문제를 수정했습니다. 이 반복 안에서 중복 노드를 건너뛰도록 내부적으로 조정했습니다.

  참고: [#310](https://github.com/sqlalchemy/alembic/issues/310)
- **[bug] [environment]**

  0.7의 버전 관리 리팩터링의 일부로 [`command.stamp()`](api/commands.md#alembic.command.stamp "alembic.command.stamp")의 더 세분화된 버전으로 추가된 [`MigrationContext.stamp()`](api/runtime.md#alembic.runtime.migration.MigrationContext.stamp "alembic.runtime.migration.MigrationContext.stamp") 메서드가 이제 명령 버전과 동일한 방식으로 “alembic_version 테이블이 없으면 생성” 단계를 포함합니다. 이 단계는 이전에 누락되어 있었습니다.

  참고: [#300](https://github.com/sqlalchemy/alembic/issues/300)
- **[bug] [autogenerate]**

  ”onupdate”, “ondelete”를 포함한 외래 키 옵션이 전체 `ForeignKeyConstraint` 지시어 안에서는 렌더링되면서도 `op.create_foreign_key()` 지시어 안에서는 렌더링되지 않던 버그를 수정했습니다.

  참고: [#298](https://github.com/sqlalchemy/alembic/issues/298)
- **[bug] [tests]**

  SQLAlchemy 1.0.5 이상에서 단위 테스트를 실행할 때 발생하는 “legacy_schema_aliasing” 플래그 관련 경고를 바로잡았습니다.

## 0.7.6

릴리스: May 5, 2015

### feature

- **[feature] [versioning]**

  조상 리비전의 집합이 모두 동일한 여러 병합 지점이 있는 경우 업그레이드할 수 없고 단언 실패가 발생하던 버그를 수정했습니다. 이전에는 병합 지점이 항상 alembic_revision에서 이전 리비전 중 하나를 새 리비전으로 바꾸는 UPDATE를 적어도 하나 필요로 한다고 가정했습니다. 그러나 이 경우 병합 지점 중 하나에 이미 도달했다면 나머지 병합 지점에는 UPDATE할 행이 없으므로 대상 버전을 INSERT해야 합니다.

  참고: [#297](https://github.com/sqlalchemy/alembic/issues/297)
- **[feature] [autogenerate]**

  `compare_against_backend` 메서드를 제공함으로써, 타입 비교 함수를 환경별로뿐만 아니라 사용자 정의 타입 자체에도 둘 수 있도록 지원을 추가했습니다. 타입 비교를 자세히 설명하는 새 문서 섹션 [타입 비교하기](autogenerate.md#compare-types)를 추가했습니다.

  참고: [#296](https://github.com/sqlalchemy/alembic/issues/296)
- **[feature] [operations]**

  ”오프라인” 모드를 사용할 때 SQL 구성 요소의 컴파일에 `literal_binds` 플래그를 전달하는 새 옵션 [`EnvironmentContext.configure.literal_binds`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.literal_binds "alembic.runtime.environment.EnvironmentContext.configure")를 추가했습니다. 이로 인해 insert, update, delete 같은 SQL 객체와 `text()`를 사용해 보내는 텍스트 문은 방언이 리터럴 값을 자동으로 “인라인” 렌더링하려고 시도하도록 컴파일됩니다. 일반적으로 일부 타입만 지원됩니다. 값의 특정 리터럴 표현을 강제하는 데 사용하는 구성 요소는 여전히 [`Operations.inline_literal()`](ops.md#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal")입니다. [`EnvironmentContext.configure.literal_binds`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.literal_binds "alembic.runtime.environment.EnvironmentContext.configure") 플래그는 새 환경에서 생성되는 `env.py` 파일의 “오프라인” 섹션에 추가됩니다.

  참고: [#255](https://github.com/sqlalchemy/alembic/issues/255)

### bug

- **[bug] [batch]**

  이전에 작동하지 않던 배치 모드의 [`copy_from`](ops.md#alembic.operations.Operations.batch_alter_table.params.copy_from "alembic.operations.Operations.batch_alter_table") 매개변수를 완전히 구현했습니다. 이로써 “배치 모드”를 `--sql`과 함께 사용할 수 있습니다.

  참고: [#289](https://github.com/sqlalchemy/alembic/issues/289)
- **[bug] [batch]**

  내부적으로 이름이 잘못 지정되어 배치 컨텍스트 안의 작업을 진행할 수 없던 [`BatchOperations.create_index()`](ops.md#alembic.operations.BatchOperations.create_index "alembic.operations.BatchOperations.create_index") 지시어 지원을 바로잡았습니다. 인덱스 생성 작업은 [`recreate`](ops.md#alembic.operations.Operations.batch_alter_table.params.recreate "alembic.operations.Operations.batch_alter_table")가 “always”로 설정되어 있거나 배치 작업에 테이블 재생성이 필요한 다른 명령이 포함된 경우에만 더 큰 “배치 테이블 재생성” 작업의 일부로 진행됩니다.

  참고: [#287](https://github.com/sqlalchemy/alembic/issues/287)

## 0.7.5

릴리스: March 19, 2015

### feature

- **[feature] [commands]**

  외부의 엔진 및 연결 같은 상태를 일련의 Alembic API 호출과 공유하는 사용 사례를 돕기 위해 새로운 기능 [`Config.attributes`](api/config.md#alembic.config.Config.attributes "alembic.config.Config.attributes")를 추가했습니다. 또한 이 단순하지만 꽤 중요한 사용 사례를 설명하는 새 쿡북 섹션을 추가했습니다.

  더 보기

  [하나 이상의 프로그래밍 방식 마이그레이션 명령에서 연결 공유하기](cookbook.md#connection-sharing)
- **[feature] [environment]**

  기본 `env.py` 스크립트의 형식을 조금 다듬었습니다. 이제 트랜잭션의 범위뿐만 아니라 시작 엔진에서의 연결에도 컨텍스트 관리자를 사용합니다. 외부 연결이 전달되는 사용 사례를 지원하기 위해 엔진도 이제 “connectable”이라고 부릅니다.
- **[feature] [versioning]**

  여러 헤드가 있을 때 “heads”를 인수로 받으면 “alembic stamp”가 작동하도록 지원을 추가했습니다.

  참고: [#267](https://github.com/sqlalchemy/alembic/issues/267)

### bug

- **[bug] [autogenerate]**

  `--autogenerate` 옵션은 `--sql` 같은 “오프라인” 모드와 함께 사용하면 유효하지 않습니다. 이제 나중에 더 깊은 곳에서 실패하는 대신 `CommandError` 예외가 발생합니다. Johannes Erdfelt님이 풀 리퀘스트를 제공했습니다.

  참고: [#266](https://github.com/sqlalchemy/alembic/issues/266)
- **[bug] [mssql] [operations]**

  mssql DROP COLUMN 지시어가 DDL을 실행할 때 “schema” 같은 수정자를 포함하지 못하던 버그를 수정했습니다.

  참고: [#284](https://github.com/sqlalchemy/alembic/issues/284)
- **[bug] [autogenerate] [postgresql]**

  SQLAlchemy 백엔드가 현재 이러한 구조의 리플렉션을 지원하지 않으므로, Postgresql의 “함수형” 인덱스는 자동 생성 과정에서 부득이하게 건너뜁니다. Postgresql에서 이러한 인덱스가 감지되면 SQLAlchemy 백엔드와 Alembic 백엔드 모두에서 경고가 표시됩니다.

  참고: [#282](https://github.com/sqlalchemy/alembic/issues/282)
- **[bug] [autogenerate] [mysql]**

  MySQL 백엔드가 삭제된 고유 인덱스 및/또는 제약 조건을 동시에 두 가지 모두로 보고하던 버그를 수정했습니다. 이는 MySQL에 실제로 “고유 인덱스”와 다르게 보고되는 “고유 제약 조건” 구성 요소가 없어 두 목록에 모두 나타나기 때문입니다. 다만 최종적으로, 판단에 사용할 다른 정보가 없으면 객체가 처음에 고유 제약 조건으로 생성된 경우에도 MySQL 백엔드는 삭제된 고유 인덱스/제약 조건을 인덱스로 보고합니다. 이는 고유 제약 조건과 고유 인덱스를 별도로 보고할 수 있는 Postgresql 같은 다른 백엔드와 다릅니다.

  참고: [#276](https://github.com/sqlalchemy/alembic/issues/276)
- **[bug] [commands]**

  다운그레이드 작업의 `--sql` 모드에서 부분 리비전 식별자를 “시작 리비전”으로 사용하면 제대로 해석되지 않던 버그를 수정했습니다.

  이 변경의 부수 효과로, [`EnvironmentContext.get_starting_revision_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_starting_revision_argument "alembic.runtime.environment.EnvironmentContext.get_starting_revision_argument") 메서드는 모든 경우에 “시작” 리비전을 원래 주어진 “부분” 형식으로 반환합니다. 이전에는 `command.stamp()` 명령 안에서 실행할 때 [`EnvironmentContext`](api/runtime.md#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")에 전달하기 전에 전체 번호로 해석되었습니다. 이 값을 실제 리비전 번호로 해석하는 작업은 기본적으로 오프라인 마이그레이션 과정 안의 더 근본적인 수준으로 옮겨졌습니다.

  참고: [#269](https://github.com/sqlalchemy/alembic/issues/269)

## 0.7.4

릴리스: January 12, 2015

### bug

- **[bug] [autogenerate] [postgresql]**

  숫자나 부동 소수점(예: 소수 자릿수가 있는) 값을 나타내면서 `text()` 없이 지정된 서버 기본값이 Postgresql 전용 “서버 기본값 비교” 검사에서 실패하던 문제를 바로잡았습니다. PG는 테이블 명세에서 따옴표가 있는 값을 받아들이므로 이는 여전히 유효합니다. Dimitris Theodorou님이 풀 리퀘스트를 제공했습니다.

  참고: [#241](https://github.com/sqlalchemy/alembic/issues/241)
- **[bug] [autogenerate]**

  [`ForeignKeyConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKeyConstraint "(SQLAlchemy v2.1에서)")의 렌더링은 이제 원본 열과 대상 열의 이름이 Python 측에서만 설정될 수 있는 `.key` 어트리뷰트의 값이 아니라 각 열의 데이터베이스 측 이름이 되도록 보장합니다. 이는 Alembic이 실제로 Python 내의 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체를 참조할 필요 없이 제약 조건의 DDL을 독립 객체로 생성하므로, 이러한 Python 전용 키 이름을 데이터베이스 열 이름으로 해석하는 단계가 없기 때문입니다.

  참고: [#259](https://github.com/sqlalchemy/alembic/issues/259)
- **[bug] [autogenerate]**

  Python 내의 테이블이 사용자 정의 열 키를 사용하는 경우(예: `Column`에 `key='foo'` kwarg를 사용), 리플렉션된 테이블에는 대응시킬 이러한 키가 없으므로 기존 외래 키와 메타데이터에 지정된 외래 키의 비교가 실패하던 외래 키 자동 생성 버그를 수정했습니다. 자동 생성의 외래 키 비교는 이제 모든 경우에 열의 데이터베이스 측 이름을 보도록 보장합니다. 이는 고유 제약 조건과 인덱스의 동일한 기능과 일치합니다.

  참고: [#260](https://github.com/sqlalchemy/alembic/issues/260)
- **[bug] [autogenerate]**

  이름에 “sqlalchemy”가 포함된 모듈에 속한 타입이 `sqlalchemy.` 네임스페이스의 일부로 오인되던 자동 생성 타입 렌더링 문제를 수정했습니다. Bartosz Burclaf님이 풀 리퀘스트를 제공했습니다.

  참고: [#261](https://github.com/sqlalchemy/alembic/issues/261)

## 0.7.3

릴리스: December 30, 2014

### bug

- **[bug] [versioning]**

  버전 파일이 전혀 없으면 업그레이드 / 이력 작업이 AttributeError로 실패하던 새 버전 관리 시스템의 회귀를 수정했습니다.

  참고: [#258](https://github.com/sqlalchemy/alembic/issues/258)

## 0.7.2

릴리스: December 18, 2014

### bug

- **[bug] [autogenerate] [sqlite]**

  이제 이름이 없는 UNIQUE 제약 조건도 보고하는 현재 SQLAlchemy 1.0과 완전히 작동하도록, 고유 제약 조건의 자동 생성과 관련하여 SQLite 백엔드를 조정했습니다.
- **[bug] [batch]**

  대상 테이블에 동일한 대상 테이블을 가리키는 외래 키가 여러 개 있으면 배치 메커니즘이 “table already exists” 오류로 실패하던 배치 버그를 수정했습니다. 도움을 주신 Lucas Kahlert님께 감사드립니다.

  참고: [#254](https://github.com/sqlalchemy/alembic/issues/254)
- **[bug] [mysql]**

  외래 키에 의한 암시적 인덱스를 건너뛰는 MySQL 루틴이 이름 없는 고유 인덱스까지 잡아내던 문제를 수정했습니다. 이러한 인덱스는 열의 이름을 따서 이름이 지정되어 FK 인덱스처럼 보이기 때문입니다. Johannes Erdfelt님이 풀 리퀘스트를 제공했습니다.

  참고: [#251](https://github.com/sqlalchemy/alembic/issues/251)
- **[bug] [mssql] [oracle]**

  재정의된 `_exec()` 메서드가 0.7 시리즈에서 이제 필요한 값을 반환하지 못하던 MSSQL 및 Oracle 방언의 회귀를 바로잡았습니다.

  참고: [#253](https://github.com/sqlalchemy/alembic/issues/253)

## 0.7.1

릴리스: December 3, 2014

### feature

- **[feature] [autogenerate]**

  FOREIGN KEY 제약 조건의 자동 생성 지원이 추가되었습니다. `include_object` 지원을 포함하여 UNIQUE 제약 조건과 동일한 방식으로 자동 생성 과정 안에서 제공됩니다. 이 작업의 어려운 부분을 맡아 주신 Ann Kamyshnikova님께 깊이 감사드립니다.

  참고: [#178](https://github.com/sqlalchemy/alembic/issues/178)
- **[feature] [batch]**

  외래 키 제약 조건을 삭제하는 데 필요한 [`naming_convention`](ops.md#alembic.operations.Operations.batch_alter_table.params.naming_convention "alembic.operations.Operations.batch_alter_table") 인수를 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table")에 추가했습니다. 외래 키 제약 조건은 대상 데이터베이스에서 이름이 없는 경우가 많으며, 이름이 있더라도 0.9 시리즈 기준으로 SQLAlchemy는 아직 이러한 이름을 포함하지 않습니다.

  더 보기

  [이름이 없거나 있는 외래 키 제약 조건 삭제하기](batch.md#dropping-sqlite-foreign-keys)
- **[feature] [batch]**

  리플렉션될 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체에 맞게 인수를 직접 전달할 수 있도록 두 개의 새 인수 [`Operations.batch_alter_table.reflect_args`](ops.md#alembic.operations.Operations.batch_alter_table.params.reflect_args "alembic.operations.Operations.batch_alter_table")와 [`Operations.batch_alter_table.reflect_kwargs`](ops.md#alembic.operations.Operations.batch_alter_table.params.reflect_kwargs "alembic.operations.Operations.batch_alter_table")를 추가했습니다.

  더 보기

  [테이블 리플렉션 제어하기](batch.md#batch-controlling-table-reflection)

### bug

- **[bug] [batch]**

  `render_as_batch` 플래그가 실수로 `True`로 하드코딩되어 모든 자동 생성이 배치 모드로 출력되고 있었습니다… 다시 env.py에서 선택한 경우에만 배치 모드가 사용되도록 수정했습니다.
- **[bug] [batch]**

  [`BatchOperations.create_foreign_key()`](ops.md#alembic.operations.BatchOperations.create_foreign_key "alembic.operations.BatchOperations.create_foreign_key")를 호출할 때 “source_schema” 인수가 올바르게 전달되지 않던 버그를 수정했습니다. Malte Marquarding님이 풀 리퀘스트를 제공했습니다.
- **[bug] [batch]**

  배치 복사 시스템 안에서 CHECK 제약 조건과 Boolean, Enum 같은 이른바 “스키마” 타입의 검사, 복사, 렌더링을 바로잡았습니다. 테이블을 복사할 때 CHECK 제약 조건이 “두 배”가 되지 않으며, 또한 CHECK 제약 조건의 멤버 열을 검사하는 작업이 더 이상 어트리뷰트 오류로 실패하지 않습니다.

  참고: [#249](https://github.com/sqlalchemy/alembic/issues/249)

## 0.7.0

릴리스: November 24, 2014

### changed

- **[changed] [commands]**

  `alembic current` 명령의 `--head_only` 옵션은 사용 중단되었습니다. `current` 명령은 이제 기본적으로 버전 번호만 나열합니다. 추가 출력을 보려면 `--verbose`를 사용하십시오.
- **[changed] [autogenerate]**

  [`EnvironmentContext.configure.user_module_prefix`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.user_module_prefix "alembic.runtime.environment.EnvironmentContext.configure") 매개변수의 기본값은 **더 이상 SQLAlchemy 접두사와 같지 않습니다**. 생략하면 이제 사용자 정의 타입은 자동 생성된 모듈에서 렌더링될 때 타입 클래스 자체의 `__module__` 어트리뷰트를 사용합니다.

  참고: [#229](https://github.com/sqlalchemy/alembic/issues/229)
- **[changed] [compatibility]**

  최소 SQLAlchemy 버전은 이제 0.7.6이지만, 0.8.4 이상을 강력히 권장합니다. 테스트 모음을 전면 개편하여 0.7.6 이후의 모든 SQLAlchemy 버전에서 테스트가 완전히 통과할 수 있습니다.

### feature

- **[feature] [versioning]**

  ”여러 헤드 / 브랜치” 기능이 이제 도입되었습니다. 이는 Alembic이 시작된 이래 단연 가장 중요한 변경입니다. 대부분의 명령의 작업 흐름은 바뀌지 않았고 버전 파일의 형식과 `alembic_version` 테이블도 그대로이지만, 여러 버전 파일이 동일한 부모나 “base”를 참조하는 경우를 위한 새로운 기능 모음이 열립니다. 브랜치 병합, 이름이 지정된 서로 다른 헤드에 걸친 작업, 여러 독립적인 base가 이제 모두 지원됩니다. 이 기능은 버전 관리와 순회의 내부에 근본적인 변경을 가져오며, 0.7 안의 다음 몇 차례 후속 릴리스 동안은 “베타 모드”로 취급해야 합니다.

  더 보기

  [브랜치 다루기](branches.md#branches)

  참고: [#167](https://github.com/sqlalchemy/alembic/issues/167)
- **[feature] [versioning]**

  여러 독립적인 base에 대한 지원과 함께, 이제 특정 버전 디렉터리도 사용자가 정의한 여러 디렉터리를 포함하도록 구성할 수 있습니다. 여러 디렉터리가 있으면 다운 리비전이 없는 리비전 파일을 생성할 때 시작 디렉터리를 지정해야 합니다. 그 이후 해당 계보를 따라 후속 리비전을 생성하면 새 파일에 자동으로 그 디렉터리를 사용합니다.

  더 보기

  [여러 버전 디렉터리 설정하기](branches.md#multiple-version-directories)

  참고: [#124](https://github.com/sqlalchemy/alembic/issues/124)
- **[feature] [operations] [sqlite]**

  변경할 테이블을 새 구조의 새 테이블로 복사하고 이전 테이블을 삭제하는 “이동 및 복사(move and copy)” 작업 흐름이 추가되었습니다. 이제 새로운 [`Operations.batch_alter_table()`](ops.md#alembic.operations.Operations.batch_alter_table "alembic.operations.Operations.batch_alter_table") 시스템을 사용하여 SQLite뿐만 아니라 일반적으로 모든 데이터베이스 백엔드에 대해 구현되어 있습니다. 이 지시어는 해당 테이블에 특정한 열 및 제약 조건 수준의 변경을 모으는 테이블별 작업 컨텍스트를 제공하며, 컨텍스트가 끝날 때 이전 테이블의 구조와 주어진 변경 사항을 결합한 새 테이블을 생성하고, 이전 테이블의 데이터를 새 테이블로 복사한 다음, 마지막으로 이전 테이블을 삭제하고 새 테이블의 이름을 기존 이름으로 변경합니다. SQLite는 전통적인 ALTER 지시어를 거의 지원하지 않으므로, 모든 기능을 갖춘 SQLite 마이그레이션에는 이것이 필요합니다. 배치 지시어는 다른 데이터베이스와도 여전히 호환되는 코드를 만들도록 의도되었습니다. “이동 및 복사” 과정은 기본적으로 SQLite에서만 일어나며, 한편으로 하나의 “이동 및 복사” 안에서 여러 테이블 변경 작업을 진행할 수 있게 하고 이 작업이 실제로 언제 일어나는지 명시적으로 제어할 수 있게 함으로써 SQLite의 요구 사항을 어느 정도 합리적으로 다룰 수 있게 합니다. “이동 및 복사” 기능은 선택적으로 다른 백엔드에도 적용할 수 있지만, 다른 테이블의 참조 무결성 제약 조건을 다루는 일은 여전히 명시적으로 처리해야 합니다.

  더 보기

  [SQLite와 그 밖의 데이터베이스에서 “배치” 마이그레이션 실행하기](batch.md#batch-migrations)

  참고: [#21](https://github.com/sqlalchemy/alembic/issues/21)
- **[feature] [commands]**

  `alembic upgrade`, `alembic downgrade`, `alembic history`에서 사용하는 상대 리비전 식별자를 특정 리비전과도 결합하여(예: `alembic upgrade ae10+3`), 주어진 정확한 버전에 상대적인 마이그레이션 대상을 만들 수 있습니다.
- **[feature] [commands]**

  새 명령 `alembic show`, `alembic heads`, `alembic merge`가 추가되었습니다. 또한 `alembic history`, `alembic current`, `alembic branches`, `alembic heads` 같은 여러 정보 표시 명령에 새 옵션 `--verbose`가 추가되었습니다. `alembic revision`에도 새로운 브랜치 관리 시스템에서 사용되는 여러 새 옵션이 있습니다. 새 필드와 어트리뷰트를 지원하기 위해 많은 경우 명령의 출력이 변경되었습니다. 특히 `history` 명령은 이제 `--verbose`를 보낸 경우에만 “자세한(verbose)” 출력을 반환하며, 이 플래그가 없으면 짧은 줄 항목으로 표시하던 이전 동작으로 돌아갑니다(문서에서는 이 동작이 변경된 적이 없습니다).
- **[feature] [config]**

  새 인수 [`Config.config_args`](api/config.md#alembic.config.Config.params.config_args "alembic.config.Config")를 추가했습니다. API로 만든 [`Config`](api/config.md#alembic.config.Config "alembic.config.Config")가 `.ini` 파일을 처리할 때 치환 값으로 사용될 대체 변수의 딕셔너리를 전달할 수 있습니다. Noufal Ibrahim님이 풀 리퀘스트를 제공했습니다.
- **[feature] [operations]**

  [`Operations.create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table") 메서드를 사용하면 이제 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체가 반환됩니다. 이 `Table`은 이후의 SQL 작업, 특히 [`Operations.bulk_insert()`](ops.md#alembic.operations.Operations.bulk_insert "alembic.operations.Operations.bulk_insert") 작업에서 사용하기에 적합합니다.

  참고: [#205](https://github.com/sqlalchemy/alembic/issues/205)
- **[feature] [autogenerate]**

  인덱스와 고유 제약 조건이 이제 [`EnvironmentContext.configure.include_object`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure") 훅에 포함됩니다. 인덱스는 타입 `"index"`로, 고유 제약 조건은 타입 `"unique_constraint"`로 전달됩니다.

  참고: [#203](https://github.com/sqlalchemy/alembic/issues/203)
- **[feature]**

  이제 SQLAlchemy의 테스트 인프라를 사용하여 테스트를 실행합니다. 이 시스템은 nose와 pytest를 모두 지원하며, Alembic 테스트가 임의 개수의 백엔드, 병렬 테스트, 서드파티 방언 테스트를 지원할 수 있는 길을 엽니다.

### bug

- **[bug] [commands]**

  `alembic revision` 명령은 `revision_environment` 플래그가 설정되어 자동 생성을 지정하지 않더라도 `alembic revision`을 실행할 때 `env.py`가 실행되는 매우 드문 사용 사례에 맞추기 위해 `--sql` 옵션을 받습니다. 그 외의 경우 이 플래그는 혼란을 주므로, 이제 `alembic revision`을 `--sql`과 `--autogenerate`를 함께 지정하여 호출하거나 `revision_environment`가 설정되지 않은 상태에서 `--sql`로 호출하면 오류 메시지가 발생합니다.

  참고: [#248](https://github.com/sqlalchemy/alembic/issues/248)
- **[bug] [autogenerate] [postgresql]**

  Postgresql에서 이름이 같은 경우 “drop unique”와 “drop index”를 렌더링하지 않는 규칙을 추가했습니다. 현재로서는 “인덱스”가 PostgreSQL이 생성하는 암시적 인덱스라고 가정합니다. 향후 새로운 SQLAlchemy 1.0 기능과 통합하면 이 부분이 더 견고해질 것입니다.

  참고: [#247](https://github.com/sqlalchemy/alembic/issues/247)
- **[bug] [autogenerate]**

  열과 제약 조건을 삭제할 때의 순서가 변경되었습니다. 이제 자동 생성은 “제약 조건 삭제” 호출을 “열 삭제” 호출 *앞에* 배치하므로, 제약 조건이 삭제될 때 해당 제약 조건에 관련된 열이 여전히 존재합니다.

  참고: [#247](https://github.com/sqlalchemy/alembic/issues/247)
- **[bug] [oracle]**

  Oracle은 트랜잭션 DDL을 지원하지 않으므로 Oracle 방언은 “트랜잭션 DDL”을 기본적으로 False로 설정합니다.

  참고: [#245](https://github.com/sqlalchemy/alembic/issues/245)
- **[bug] [autogenerate]**

  유니코드 리터럴이 포함된 Python 코드의 렌더링과 관련된 다양한 문제를 수정했습니다. 첫 번째는 SQLAlchemy가 테이블 이름, 열 이름, 스키마 이름을 나타내는 데 사용하는 “quoted_name” 구성 요소가, 값에 유니코드 문자가 포함된 경우 Py2K에서 `repr()`이 올바르게 작동하지 않는 문제입니다. 따라서 이들에 명시적 문자열 변환을 추가했습니다. 또한 서버 기본값 같은 SQL 표현식이 유니코드에 안전한 방식으로 생성되지 않아, 서버 기본값에 ASCII가 아닌 문자가 포함되면 디코드 오류가 발생했습니다.

  참고: [#243](https://github.com/sqlalchemy/alembic/issues/243)
- **[bug] [operations]**

  [`Operations.add_column()`](ops.md#alembic.operations.Operations.add_column "alembic.operations.Operations.add_column") 지시어는 이제 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)") 객체가 `index=True`를 지정한 경우 적절한 `CREATE INDEX` 문을 추가로 실행합니다. David Szotten님이 풀 리퀘스트를 제공했습니다.

  참고: [#174](https://github.com/sqlalchemy/alembic/issues/174)
- **[bug] [autogenerate]**

  SQL을 텍스트 문자열로 렌더링할 때 CheckConstraint() 안의 SQL 표현식에 있는 바인드 매개변수가 이제 “리터럴” 값으로 해석됩니다. SQLAlchemy 0.8.0 이상에서 지원됩니다.

  참고: [#219](https://github.com/sqlalchemy/alembic/issues/219)
- **[bug] [autogenerate]**

  명시적 PrimaryKeyConstraint의 일부인 열의 “nullable” 플래그가 False로 설정되지 않아 잘못된 자동 생성 결과를 만드는 SQLAlchemy 이슈 #3023(0.9.5에서 수정됨)에 대한 우회 처리를 추가했습니다. 또한 이와 관련하여 NULL 정수 열이 기본 키 열로 바뀔 때 MySQL의 암시적 서버 기본값 ‘0’을 보정하는 수정을 MySQL에 추가했습니다.

  참고: [#199](https://github.com/sqlalchemy/alembic/issues/199)
- **[bug] [autogenerate] [mysql]**

  #208 등의 수정과 관련된 문제를 바로잡았습니다. Alembic이 MySQL이 암시적으로 생성한 인덱스를 자동 생성 목록에서 제거하려고 할 때, MySQL이 보고하는 복합 외래 키가 KeyError를 일으켰습니다.

  참고: [#240](https://github.com/sqlalchemy/alembic/issues/240)
- **[bug] [autogenerate]**

  ”alembic_version” 테이블이 대상 메타데이터에 있으면 자동 생성은 이 테이블도 건너뜁니다. Dj Gilcrease님이 풀 리퀘스트를 제공했습니다.

  참고: [#28](https://github.com/sqlalchemy/alembic/issues/28)
- **[bug] [autogenerate]**

  [`EnvironmentContext.configure.version_table`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.version_table "alembic.runtime.environment.EnvironmentContext.configure")과 [`EnvironmentContext.configure.version_table_schema`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.version_table_schema "alembic.runtime.environment.EnvironmentContext.configure") 인수가 이제 자동 생성 과정에서 준수되어, 데이터베이스 리플렉션 측과 대상 메타데이터 측 모두에서 이 이름들이 “건너뛸” 이름으로 사용됩니다.

  참고: [#77](https://github.com/sqlalchemy/alembic/issues/77)
- **[bug] [templates]**

  Mako가 `'rb'`로 템플릿을 읽으므로, 이제 리비전 파일은 `open()`에 `'wb'` 수정자를 사용하여 작성됩니다. 이로써 Windows에서 관찰된 것처럼 CR이 두 배가 되는 것을 방지합니다. 출력의 인코딩은 이제 기본적으로 ‘utf-8’이며, 새로 추가된 구성 파일 매개변수 `output_encoding`을 사용하여 설정할 수 있습니다.

  참고: [#234](https://github.com/sqlalchemy/alembic/issues/234)
- **[bug] [operations]**

  작업 안에서 `schema` 인수를 사용할 때 [`quoted_name`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.quoted_name "(SQLAlchemy v2.1에서)") 구성 요소를 사용할 수 있도록 지원을 추가했습니다. 이로써 점이 포함된 이름을 완전히 따옴표로 묶을 수 있고, 이름별로 구성 가능한 인용을 제공할 수 있습니다.

  참고: [#230](https://github.com/sqlalchemy/alembic/issues/230)
- **[bug] [autogenerate] [postgresql]**

  Postgresql Alembic 방언이 자동 생성 중에 리플렉션되는 INTEGER/BIGINT 열의 서버 기본값에서 잠재적 시퀀스 이름을 포함하는 `nextval(<name>...)` 패턴을 검사한 다음, `pg_catalog`에 질의하여 이 시퀀스가 리플렉션되는 열의 “소유”인지 확인하는 루틴을 추가했습니다. 그렇다면 이를 SERIAL 또는 BIGSERIAL 열로 가정하여 열 리플렉션은 물론 모든 종류의 server_default 비교나 렌더링에서 서버 기본값을 생략하며, 이런 일이 있었음을 나타내는 INFO 메시지를 로그에 남깁니다. 이로써 SERIAL/BIGSERIAL 열의 SEQUENCE가 자동 생성 작업 안에 불필요하게 나타나지 않습니다.

  참고: [#73](https://github.com/sqlalchemy/alembic/issues/73)
- **[bug] [autogenerate]**

  자동 생성이 [`Index`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Index "(SQLAlchemy v2.1에서)") 안의 표현식, [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")의 `server_default`, [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column")의 `existing_server_default`를 렌더링하는 시스템이 `func.somefunction()`, `cast()`, `desc()` 등 임의의 SQLAlchemy SQL 구성 요소를 예상하도록 전면 개편되었습니다. 이 시스템은 선호될 수 있는 방식처럼 애플리케이션의 소스 코드에서 원래 작성된 완전한 Python 표현식을 렌더링하지는 않습니다. 그렇게 하려면 지나치게 복잡하고 어렵기 때문입니다. 대신 자동 생성 대상인 백엔드에 대해 SQL 표현식을 렌더링한 다음, 그 SQL을 리터럴 SQL 문자열로 [`text()`](https://docs.sqlalchemy.org/en/21/core/sqlelement/#sqlalchemy.sql.expression.text "(SQLAlchemy v2.1에서)") 구성 요소 안에 렌더링합니다. 이 접근 방식에는 렌더링된 SQL 구성 요소가 모든 경우에 백엔드에 독립적이지는 않을 수 있다는 단점이 여전히 있으므로 소수의 경우에는 여전히 수동 개입이 필요하지만, 전반적으로 이제 대다수의 경우가 올바르게 작동할 것입니다. 이에 대해 풀 리퀘스트와 지원을 제공해 주신 Carlos Rivera님께 깊이 감사드립니다.

  참고: [#196](https://github.com/sqlalchemy/alembic/issues/196), [#197](https://github.com/sqlalchemy/alembic/issues/197), [#64](https://github.com/sqlalchemy/alembic/issues/64)
- **[bug] [operations]**

  SQLAlchemy 0.7을 사용 중일 때 [`Operations.create_foreign_key()`](ops.md#alembic.operations.Operations.create_foreign_key "alembic.operations.Operations.create_foreign_key")는 “match” 키워드를 `ForeignKeyConstraint`에 전달하지 않습니다. 이 키워드는 SQLAlchemy 0.8.0부터 추가되었습니다.

## 0.6.7

릴리스: September 9, 2014

### feature

- **[feature]**

  [`Operations.create_index()`](ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index") 지시어를 사용할 때 함수형 인덱스 지원을 추가했습니다. 열 목록 안에 리터럴 SQL 표현식을 포함하는 SQLAlchemy `text()` 구성 요소를 전달할 수 있습니다. [`Operations.create_index()`](ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index")는 `Index` 구성 요소가 협조하도록 내부적으로 약간의 편법을 수행합니다. 이는 `Index`의 현재 제한 일부를 우회하는 것으로, 언젠가는 SQLAlchemy 쪽에서 해결되어야 합니다.

  참고: [#222](https://github.com/sqlalchemy/alembic/issues/222)

### bug

- **[bug] [mssql]**

  MSSQL 방언에서 “테이블 이름 변경”이 SQL Server에서 요구되는 `sp_rename()`을 사용하지 않던 버그를 수정했습니다. Łukasz Bołdys님이 풀 리퀘스트를 제공했습니다.

## 0.6.6

릴리스: August 7, 2014

### feature

- **[feature]**

  새로운 접근자 [`MigrationContext.config`](api/runtime.md#alembic.runtime.migration.MigrationContext.config "alembic.runtime.migration.MigrationContext.config")를 추가했습니다. [`EnvironmentContext`](api/runtime.md#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext") 및 [`Config`](api/config.md#alembic.config.Config "alembic.config.Config")와 함께 사용하면 이 config가 반환됩니다. Marc Abramowitz님이 패치를 제공했습니다.

### bug

- **[bug]**

  버전 파일의 모음을 가져올 때 Alembic은 이제 `versions/` 디렉터리에 있는 `__init__.py`라는 이름의 파일을 무시합니다. Michael Floering님이 풀 리퀘스트를 제공했습니다.

  참고: [#95](https://github.com/sqlalchemy/alembic/issues/95)
- **[bug]**

  자동 생성이 기본 스키마를 포함한 여러 스키마에 걸쳐 테이블을 감지할 때 None을 문자열 값과 정렬하려고 시도하던 Py3K 버그를 수정했습니다. paradoxxxzero님이 풀 리퀘스트를 제공했습니다.
- **[bug]**

  자동 생성 렌더링은 열/요소의 수가 255개를 초과하면 Table 구성 요소 안의 인수를 `*[...]`를 사용하여 렌더링합니다. Ryan P. Kelly님이 풀 리퀘스트를 제공했습니다.
- **[bug]**

  스키마 이름이 있을 때 자동 생성에서 외래 키 제약 조건이 렌더링되지 않던 버그를 수정했습니다. Andreas Zeidler님이 풀 리퀘스트를 제공했습니다.
- **[bug]**

  ”서버 기본값” 비교가 여러 플랫폼과 표현식, 특히 Postgresql 백엔드에서 더 잘 작동하도록 아주 세부적인 부분을 몇 가지 수정했습니다. 대부분 적절한 시점에 백엔드별로 다양한 표현식을 따옴표로 묶거나 묶지 않는 것과 관련됩니다. Postgresql interval 및 배열 기본값 같은 기본값에 대한 지원을 바로잡고 테스트했습니다.

  참고: [#212](https://github.com/sqlalchemy/alembic/issues/212)
- **[bug]**

  자동 생성에서 “삭제”로 계산하지 않아야 할 MySQL 인덱스에 대한 검사를 더욱 완화했습니다. 이번에는 암시적으로 생성된 인덱스의 이름이 실제 열이 아니라 복합 외래 키 제약 조건과 같을 수 있다는 보고가 있었으므로, 이제 이러한 인덱스도 감지되면 건너뜁니다.

  참고: [#208](https://github.com/sqlalchemy/alembic/issues/208)

### misc

- **[enhancement]**

  `CommandError` 때문에 Alembic 명령줄 실행이 실패하면, 이제 출력 문자열 앞에 `"FAILED:"`를 붙이고 `log.error()`를 사용하여 오류를 로그 출력에도 기록합니다.

  참고: [#209](https://github.com/sqlalchemy/alembic/issues/209)

## 0.6.5

릴리스: May 3, 2014

### feature

- **[feature] [environment]**

  새로운 기능 [`EnvironmentContext.configure.transaction_per_migration`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.transaction_per_migration "alembic.runtime.environment.EnvironmentContext.configure")을 추가했습니다. True이면 일련의 마이그레이션 전체가 아니라 각 마이그레이션마다 개별적으로 BEGIN/COMMIT 쌍이 실행됩니다. 이는 트랜잭션 DDL을 완전히 비활성화하지 않고도, 개별 트랜잭션 안에 있어야 하는 일부 데이터베이스 지시어를 지원하기 위한 것입니다.

  참고: [#201](https://github.com/sqlalchemy/alembic/issues/201)

### bug

- **[bug] [autogenerate] [mysql]**

  이번 릴리스의 “자동 생성 인덱스 감지” 버그입니다. MySQL 테이블에 열과 이름이 같은 Index가 포함되어 있으면, 실제로는 그렇지 않은데도 자동 생성이 이를 “추가”로 보고했습니다. 이는 MySQL이 이런 성격의 인덱스를 암시적으로 생성하기 때문에 리플렉션된 해당 인덱스를 무시하기 때문입니다. 이제 백엔드가 이미 존재한다고 보고하는 것을 확인하면 MySQL에서 열과 이름이 같은 인덱스를 무시합니다. 즉, 이러한 인덱스의 추가는 여전히 감지할 수 있지만 삭제는 감지할 수 없습니다. 열과 이름이 같은 백엔드 인덱스가 사용자가 생성한 것인지 MySQL이 생성한 것인지 구별할 수 없기 때문입니다.

  참고: [#202](https://github.com/sqlalchemy/alembic/issues/202)
- **[bug] [autogenerate]**

  삭제할 데이터베이스 전용 열을 평가할 때 `include_object()` 필터가 원래의 `Column` 객체를 받지 못하던 버그를 수정했습니다. 이 객체에는 부모 `Table`과, 열을 다시 생성하는 “다운그레이드” 사례를 생성하는 데 중요한 열의 다른 측면이 포함되지 않았습니다.

  참고: [#200](https://github.com/sqlalchemy/alembic/issues/200)
- **[bug] [environment]**

  사용 중인 [`Config`](api/config.md#alembic.config.Config "alembic.config.Config")가 실제로 명령줄 호출에서 비롯된 것이 아니면 [`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument")가 실패하던 버그를 수정했습니다.

  참고: [#195](https://github.com/sqlalchemy/alembic/issues/195)
- **[bug] [autogenerate]**

  [#183](https://github.com/sqlalchemy/alembic/issues/183)에 이어 명명 규칙과 관련된 또 다른 버그를 수정했습니다. 인덱스에 규칙으로 만들어진 이름이 있을 때 add_index() drop_index() 지시어가 `f()` 구성 요소를 올바르게 렌더링하지 못했습니다.

  참고: [#194](https://github.com/sqlalchemy/alembic/issues/194)

## 0.6.4

릴리스: March 28, 2014

### feature

- **[feature]**

  [`command.revision()`](api/commands.md#alembic.command.revision "alembic.command.revision") 명령은 이제 새로 생성된 리비전에 해당하는 [`Script`](api/script.md#alembic.script.Script "alembic.script.Script") 객체를 반환합니다. 이 명령을 호출하는 스크립트에서 사용할 수 있도록, 이 구조에서 리비전 ID, 모듈 문서 및 그 밖의 모든 것을 얻을 수 있습니다. Robbie Coomber님이 풀 리퀘스트를 제공했습니다.

### bug

- **[bug] [mssql]**

  [`Operations.drop_column.mssql_drop_check`](ops.md#alembic.operations.Operations.drop_column.params.mssql_drop_check "alembic.operations.Operations.drop_column") 또는 [`Operations.drop_column.mssql_drop_default`](ops.md#alembic.operations.Operations.drop_column.params.mssql_drop_default "alembic.operations.Operations.drop_column") 인수를 사용하여 기존 서버 기본값이나 제약 조건을 삭제하는 특수 EXEC가 실행될 때 테이블 이름에 따옴표를 추가했습니다.

  참고: [#186](https://github.com/sqlalchemy/alembic/issues/186)
- **[bug] [mysql]**

  MySQL “SET DEFAULT” / “DROP DEFAULT” 구문 지원을 추가/수정했습니다. 이제 서버 기본값만 변경되거나 삭제되는 경우 이 구문이 렌더링됩니다(예: “DROP DEFAULT”를 나타내려면 alter_column()에 None을 지정). 또한 열 이름이 변경되지 않는 경우 CHANGE 대신 MODIFY를 렌더링하는 지원을 추가했습니다.

  참고: [#103](https://github.com/sqlalchemy/alembic/issues/103)
- **[bug]**

  [`Operations.create_foreign_key()`](ops.md#alembic.operations.Operations.create_foreign_key "alembic.operations.Operations.create_foreign_key")에 `initially`, `match` 키워드 인수와 방언별 키워드 인수 지원을 추가했습니다.

  **태그:**
    기능

  **티켓:**
    163

  ”소스 없는” 마이그레이션 파일(예: .pyc 또는 .pyo만 있는 경우)에 대한 지원을 변경하여, 이 동작이 적용되려면 alembic.ini에 “sourceless=true” 플래그가 있어야 합니다.

  참고: [#190](https://github.com/sqlalchemy/alembic/issues/190)
- **[bug] [mssql]**

  끝없이 손길을 요구하는 기능인 인덱스/고유 제약 조건 자동 생성 감지에 수정이 더 추가되었습니다. 이번에는 아직 고유 제약 조건을 보고하지 않지만 백엔드는 고유 제약 조건을 인덱스로 보고하는 데이터베이스 방언을 수용하기 위한 것입니다. Alembic이 “이것은 인덱스다!”와 “이것은 인덱스로도 보고되는 고유 제약 조건이다!”를 구별하는 데 사용하는 로직이 더욱 향상되어, 방언이 아직 get_unique_constraints()를 구현하지 않은 것으로 관찰되면(예: mssql) 원하지 않는 마이그레이션을 만들지 않습니다. 이러한 백엔드는 고유 인덱스에 대한 인덱스 삭제를 더 이상 보고하지 않는다는 점에 유의하십시오. 보고되지 않은 고유 인덱스와 구별할 수 없기 때문입니다.

  참고: [#185](https://github.com/sqlalchemy/alembic/issues/185)
- **[bug]**

  SQLAlchemy의 새로운 명명 규칙 기능을 더 완전하게 지원하기 위해 광범위한 변경이 이루어졌습니다. SQLAlchemy는 0.9.2부터 이 기능을 추가했지만, 일부 문제를 해결하려면 0.9.4의 추가 수정이 필요하다는 점에 유의하십시오:

  1. [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체는 이제 [`target_metadata`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.target_metadata "alembic.runtime.environment.EnvironmentContext.configure")를 사용하여 연관된 `MetaData` 객체에 있는 명명 규칙을 고려합니다. [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations")가 `ADD CONSTRAINT` 같은 제약 조건 지시어를 렌더링할 때, 이제 자체 임시 `MetaData` 객체를 만들면서 이 명명 규칙을 사용합니다.
  2. 그러나 자동 생성 기능은 대부분의 경우 외래 키와 고유 제약 조건 같은 제약 조건을 최종 이름 그대로 생성한다는 점에 유의하십시오. 유일한 예외는 Boolean이나 Enum 같은 스키마 타입에 암시적으로 포함되는 제약 조건입니다. 이러한 경우 대부분에서 명명 규칙 기능은 해당 제약 조건에 적용되지 않으며 주어진 이름을 그대로 사용하지만, 한 가지 예외가 있습니다….
  3. `"%(constraint_name)s"` 토큰을 사용하는 명명 규칙, 즉 원래 이름을 구성 요소로 사용하는 새 이름을 만드는 규칙은 여전히 명명 규칙 변환기로 들어가 변환됩니다. 문제는 자동 생성이 이미 생성된 이름이 마이그레이션 파일의 소스 코드에 있는 제약 조건을 렌더링할 때 발생하며, #1과 #2가 결합되어 렌더링 시점에 이름이 두 배가 됩니다. 이를 우회하기 위해, 자동 생성은 이제 이미 토큰화된 이름을 새로운 [`Operations.f()`](ops.md#alembic.operations.Operations.f "alembic.operations.Operations.f") 구성 요소를 사용하여 렌더링합니다. 이 구성 요소는 **SQLAlchemy 0.9.4** 이상을 사용하는 경우에만 생성됩니다.

  따라서 새로운 명명 규칙 기능을 사용한다면 Alembic 0.6.4로 업그레이드할 때 SQLAlchemy 0.9.4로도 함께 업그레이드할 것을 강력히 권장합니다.

  더 보기

  [Operations와 Autogenerate에 이름 규칙 통합하기](naming.md#autogen-naming-conventions)

  참고: [#183](https://github.com/sqlalchemy/alembic/issues/183)
- **[bug]**

  `head` 같은 프로그램에서 프로그램 출력 파이프가 닫힐 때 발생할 수 있는 IOError를 억제했습니다. 다만 이는 Python 2에서만 작동합니다. Python 3에서는 시그널로 프로그램을 조기에 종료하지 않고 BrokenPipeError 경고를 억제하는 알려진 방법이 아직 없습니다.

  참고: [#160](https://github.com/sqlalchemy/alembic/issues/160)
- **[bug]**

  –sql 모드나 비 SQL 모드에서 [`Operations.inline_literal()`](ops.md#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal") 값을 사용할 때 [`Operations.bulk_insert()`](ops.md#alembic.operations.Operations.bulk_insert "alembic.operations.Operations.bulk_insert")가 제대로 작동하지 않던 버그를 수정했습니다. 이제 –sql 모드에서는 값이 직접 렌더링됩니다. “온라인” 모드와의 호환성을 위해 새 플래그 [`multiinsert`](ops.md#alembic.operations.Operations.bulk_insert.params.multiinsert "alembic.operations.Operations.bulk_insert")를 False로 설정할 수 있으며, 그러면 각 매개변수 집합이 개별 INSERT 문으로 컴파일되고 실행됩니다.

  참고: [#179](https://github.com/sqlalchemy/alembic/issues/179)
- **[bug] [py3k]**

  데코레이터와 관련된 Python 3.4의 변경으로 발생한, “레거시 키워드 인수”를 이해할 수 있게 하는 시스템의 실패를 수정했습니다. Python 3 버전 전반에서 코드가 작동하도록 하는 우회 처리를 적용했습니다.

  참고: [#175](https://github.com/sqlalchemy/alembic/issues/175)

## 0.6.3

릴리스: February 2, 2014

### feature

- **[feature]**

  새 인수 [`EnvironmentContext.configure.user_module_prefix`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.user_module_prefix "alembic.runtime.environment.EnvironmentContext.configure")를 추가했습니다. 이 접두사는 자동 생성이 사용자 정의 타입을 렌더링할 때 적용됩니다. 여기서 사용자 정의 타입이란 `sqlalchemy.` 계층 구조 밖의 모듈에서 온 모든 타입으로 정의됩니다. 이 접두사의 기본값은 `None`이며, 이 경우 [`EnvironmentContext.configure.sqlalchemy_module_prefix`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.sqlalchemy_module_prefix "alembic.runtime.environment.EnvironmentContext.configure")가 사용되어 현재 동작이 유지됩니다.

  참고: [#171](https://github.com/sqlalchemy/alembic/issues/171)
- **[feature]**

  `versions/` 디렉터리에서 마이그레이션 파일을 로드하는 [`ScriptDirectory`](api/script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory") 시스템은 이제 이른바 “소스 없는” 작업을 지원합니다. 이는 `.py` 파일이 없고 대신 `.py` 파일이 있어야 할 곳에 `.pyc` 또는 `.pyo` 파일이 직접 있는 경우입니다. Python 3.3에는 `__pycache__`라는 디렉터리 안에서 `.pyc`/`.pyo` 파일을 찾는 새로운 시스템(즉 PEP-3147)이 있지만, PEP-3147은 `.pyc`/`.pyo`가 “이전” 위치, 즉 `.py` 파일 옆에 있는 “소스 없는 임포트” 사용 사례에 대한 지원을 유지한다는 점에 유의하십시오. Python3.3을 실행할 때에도 지원되는 것은 이 사용 방식입니다.

  참고: [#163](https://github.com/sqlalchemy/alembic/issues/163)

### bug

- **[bug]**

  `TERMWIDTH`를 얻기 위해 `fcntl.ioctl()`을 호출할 때의 우회 처리를 추가했습니다. 일부 의사 tty에서 발생한다고 보고된 것처럼 함수가 0을 반환하면, `ioctl()`이 실패한 경우와 동일하게 메시지 줄 바꿈 시스템이 비활성화됩니다.

  참고: [#172](https://github.com/sqlalchemy/alembic/issues/172)
- **[bug]**

  메타데이터에 지정된 `Table` 객체에 연결의 기본 스키마(예: Postgresql의 “public”)와 이름이 일치하는 명시적 `schema` 어트리뷰트가 있는 사용 사례에 대한 자동 생성 지원을 추가했습니다. 이전에는 “schema”가 “기본” 스키마와 일치하면 `None`이라고 가정했지만, 이제 비교에서 이를 조정합니다.

  참고: [#170](https://github.com/sqlalchemy/alembic/issues/170)
- **[bug]**

  [`compare_metadata()`](api/autogenerate.md#alembic.autogenerate.compare_metadata "alembic.autogenerate.compare_metadata") 공개 API 함수는 이제 `--autogenerate` 명령과 동일한 방식으로 [`EnvironmentContext.configure.include_object`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure"), [`EnvironmentContext.configure.include_symbol`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_symbol "alembic.runtime.environment.EnvironmentContext.configure"), [`EnvironmentContext.configure.include_schemas`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure") 설정을 고려합니다. Roman Podoliaka님이 풀 리퀘스트를 제공했습니다.
- **[bug]**

  빈 리스트로 `bulk_insert()`를 호출하면 현재 연결에서 어떤 명령도 실행하지 않습니다. `--sql` 모드에서는 이미 그랬으며, 이제 “온라인” 모드에서도 마찬가지입니다.

  참고: [#168](https://github.com/sqlalchemy/alembic/issues/168)
- **[bug]**

  인덱스 및 고유 제약 조건 자동 감지에서 스키마 지원을 활성화했습니다. 이전에는 작동하지 않았으며 경우에 따라 어트리뷰트 오류로 이어질 수 있었습니다. Dimitris Theodorou님이 풀 리퀘스트를 제공했습니다.
- **[bug]**

  인덱스 자동 감지를 추가로 수정했습니다. DESC 같은 표현식으로 생성된 인덱스나 함수형 인덱스가 열을 비교하려고 할 때 더 이상 AttributeError 예외를 일으키지 않습니다.

  참고: [#164](https://github.com/sqlalchemy/alembic/issues/164)

## 0.6.2

릴리스: Fri Dec 27 2013

### feature

- **[feature] [mssql]**

  [`Operations.drop_column()`](ops.md#alembic.operations.Operations.drop_column "alembic.operations.Operations.drop_column")에 새 인수 `mssql_drop_foreign_key`를 추가했습니다. `mssql_drop_default` 및 `mssql_drop_check`와 마찬가지로, 이 열에 적용되는 단일 외래 키를 인라인으로 조회하여 삭제합니다. FK가 둘 이상인 열의 경우, 애초에 MSSQL에만 이러한 제한이 있기는 하지만 여전히 이름을 지정하여 [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint")를 명시적으로 사용해야 합니다.

### bug

- **[bug]**

  `op.create_table()`의 자동 생성은 열이 없는 `PrimaryKeyConstraint()`를 포함하지 않습니다.
- **[bug]**

  내부적으로 사용되지 않는 [`ScriptDirectory.get_base()`](api/script.md#alembic.script.ScriptDirectory.get_base "alembic.script.ScriptDirectory.get_base") 메서드가 빈 versions 디렉터리에서 호출되면 실패하던 버그를 수정했습니다.
- **[bug]**

  다양한 문제를 수용하기 위해 새로운 고유 제약 조건/인덱스 자동 생성 감지를 거의 다시 작성했습니다. 실질적인 변경이 없는 경우에 거짓 양성을 생성하지 않는 데 중점을 두었습니다. 이러한 오류가 모든 자동 생성 실행에 영향을 주기 때문입니다:

  > - 양쪽에 열 변경이 있는 이름 있는 `UniqueConstraint`가 “삭제”보다 “추가” 작업을 먼저 렌더링하여 사용자가 직접 순서를 뒤집어야 했던 고유 제약 조건 자동 생성 감지 문제를 수정했습니다.
  > - MySQL이 외래 키 열에 암시적 인덱스를 추가하는 것으로 보이는 점을 보정하여, 이것이 “제거됨”으로 나타나지 않게 했습니다. 이를 위해 인덱스/제약 조건 자동 생성 시스템이 방언별 구현에 특별한 예외를 질의해야 했습니다.
  > - 고유 인덱스를 고유 제약 조건으로, 고유 제약 조건을 고유 인덱스로 양방향 중복하는 MySQL의 동작을 수용하도록 “중복 제거” 로직을 재작업했습니다. 고유 제약 조건을 고유 인덱스로 중복하는 Postgresql의 약간 다른 로직도 계속 수용됩니다. 이를 중복하는 백엔드에서 고유 인덱스나 고유 제약 조건을 제거하면 별개의 “remove_constraint()” / “remove_index()” 쌍으로 나타날 수 있으며, 여러 백엔드를 지원하는 경우 자동 생성 후에 이를 수정해야 할 수 있다는 점에 유의하십시오.
  > - 이름 없는 고유 제약 조건을 다룰 때 SQLite 백엔드에 또 다른 방언별 예외를 추가했습니다. 백엔드가 현재 이 기법으로 만들어진 제약 조건을 보고할 수 없어 매 실행마다 “추가됨”으로 나타났기 때문입니다.
  > - `op.create_table()` 지시어는 `UniqueConstraint` 객체를 인라인으로 포함하여 자동 생성되지만, 이전에 발생했을 수 있는 것처럼 별도의 `create_unique_constraint()` 호출로 이를 중복하지 않습니다. 인덱스는 해당 테이블이 같은 스크립트에서 생성된 경우에도 여전히 별개의 `op.create_index()` 호출로 렌더링됩니다.
  > - `op.create_table()` 안의 인라인 `UniqueConstraint`에는 `deferrable`, `initially` 등의 모든 옵션이 포함됩니다. 이전에는 이들이 렌더링되지 않았습니다.

  참고: [#157](https://github.com/sqlalchemy/alembic/issues/157)
- **[bug] [mssql]**

  MSSQL 백엔드는 `--sql` 모드에서 마지막 `COMMIT` 문 뒤에 배치 구분자(예: `"GO"`)를 추가하여 해당 문도 배치 모드에서 처리되도록 보장합니다. Derek Harland님 제공.

## 0.6.1

릴리스: Wed Nov 27 2013

### feature

- **[feature]**

  ”revision”이 생성하는 “slug”의 크기를 40자로 확장했으며, 이는 새 필드 `truncate_slug_length`로도 구성할 수 있습니다. 또한 글자 단위가 아니라 단어 단위로 자릅니다. Frozenball님 제공.
- **[feature]**

  인덱스와 고유 제약 조건의 자동 생성 감지 및 렌더링 지원이 추가되었습니다. 이 로직은 진짜 고유 제약 조건과 고유 인덱스를 구별하기 위해 상당한 노력을 기울이며, Postgresql 같은 백엔드에는 몇 가지 특이한 점이 있습니다. 이 기능과 테스트를 만드는 작업은 IJL님이 제공했습니다.

  참고: [#107](https://github.com/sqlalchemy/alembic/issues/107)

### bug

- **[bug] [mysql]**

  MySQL 방언의 `op.alter_column()`이 대소문자가 섞여 있거나 공백이 있는 열 이름에 따옴표를 적용하지 못하던 버그를 수정했습니다.

  참고: [#152](https://github.com/sqlalchemy/alembic/issues/152)
- **[bug]**

  Alembic 메시지 출력의 줄 바꿈을 수정하여, 들여쓰기가 있는 “보기 좋은 출력”을 위해 터미널 너비를 가져오거나, 가져올 수 없으면 텍스트를 그대로 출력합니다. 어느 경우든 텍스트가 너무 짧게 줄 바꿈되지 않습니다.

  참고: [#135](https://github.com/sqlalchemy/alembic/issues/135)
- **[bug]**

  출력 인코딩 등과 관련된 Py3k 현장(in-place) 호환성을 수정했습니다. 새로운 io.* 패키지의 사용으로 Py2k에서 일부 비호환성이 발생했습니다. io.*에서 Py2k 파일 타입 및 StringIO 타입으로 변환하는 새 어댑터 타입이 도입되어 이 문제들이 해결되었을 것입니다. 이에 도움을 주신 Javier Santacruz님께 감사드립니다.
- **[bug]**

  list_templates 명령을 사용할 때 잘못된 형태의 `next()`가 호출되던 py3k 버그를 수정했습니다. Chris Wilkes님 제공.

  참고: [#145](https://github.com/sqlalchemy/alembic/issues/145)
- **[bug]**

  새로운 `include_object` 인수로 인해, 사용자 정의 타입 비교 함수를 사용할 때 검사된 열이 잘못 해석되어 KeyError나 그와 비슷한 표현식 관련 오류가 발생하던 버그를 수정했습니다. Maarten van Schaik님이 수정을 제공했습니다.
- **[bug]**

  `DEFERRABLE` 제약 조건 생성을 지원하도록 `op.create_foreign_key()`에 “deferrable” 키워드 인수를 추가했습니다. Pedro Romano님 제공.
- **[bug]**

  stdout으로 가는 문자열이 인코드/디코드 단계를 거치도록 보장하여, ASCII가 아닌 모든 문자가 Py2k와 Py3k 모두에서 출력 스트림에 올바르게 도달하게 했습니다. 또한 ASCII가 아닌 리비전 파일의 __doc__을 Py2k에서 유니코드로 처리할 수 있도록 Py2k에서 Mako의 parse_encoding() 루틴을 사용한 소스 인코딩 감지를 추가했습니다.

  참고: [#137](https://github.com/sqlalchemy/alembic/issues/137)

## 0.6.0

릴리스: Fri July 19 2013

### feature

- **[feature]**

  [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")에 새로운 kw 인수 `include_object`를 추가했습니다. 이는 `include_symbol` 인수의 더 유연한 버전으로, 자동 생성 과정에서 테이블뿐만 아니라 열도 필터링할 수 있게 하며, 향후 타입, 제약 조건 및 기타 구성 요소에도 작동할 것입니다. 이름과 타입, 그리고 객체가 로컬 애플리케이션 메타데이터에서 온 것인지 리플렉션된 것인지를 나타내는 플래그와 함께 완전히 구성된 스키마 객체가 전달됩니다.

  참고: [#101](https://github.com/sqlalchemy/alembic/issues/101)
- **[feature]**

  `alembic history` 명령의 출력이 이제 확장되어, git log의 형식과 비슷하게 전체 첫 메시지를 포함한 각 변경에 대한 정보를 여러 줄로 표시합니다.
- **[feature]**

  `alembic` 실행기에 전달된 `argparse` 옵션에 접근할 수 있는 [`alembic.config.Config.cmd_opts`](api/config.md#alembic.config.Config.cmd_opts "alembic.config.Config.cmd_opts") 어트리뷰트를 추가했습니다.
- **[feature]**

  새로운 명령줄 인수 `-x`를 추가했습니다. 이로써 명령줄에 추가 인수를 덧붙일 수 있으며, `env.py` 스크립트 안에서 `context.config.cmd_opts.x`를 보거나 더 간단하게는 새 메서드 [`EnvironmentContext.get_x_argument()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument")를 사용하여 이를 처리할 수 있습니다.

  참고: [#120](https://github.com/sqlalchemy/alembic/issues/120)
- **[feature]**

  이력의 일부 구간을 보기 위해 `[start]:[end]`를 지정할 수 있는 `-r` 인수를 `alembic history` 명령에 추가했습니다. 리비전 번호, 기호 “base”, “head”, 현재 마이그레이션을 나타내는 새 기호 “current”, 그리고 한 번에 한쪽에 대한 상대 범위(즉 `-r-5:head`, `-rcurrent:+3`)를 받습니다. 이 기능은 Atsushi Odagiri님이 제공했습니다.
- **[feature]**

  소스 베이스는 이제 2to3 없이도 Python 2.6부터 3.3까지 그대로 작동합니다. Python 2.5 이하에 대한 지원은 중단되었습니다. 이 모든 노력을 기울여 주신 Hong Minhee님께 깊이 감사드립니다!

  참고: [#55](https://github.com/sqlalchemy/alembic/issues/55)

### bug

- **[bug]**

  자동 생성에서 “name” 등의 옵션을 CHECK 제약 조건 안에 렌더링하는 지원을 추가했습니다. Sok Ann Yap님 제공.

  참고: [#125](https://github.com/sqlalchemy/alembic/issues/125)
- **[bug]**

  use_alter 인수가 있으면 포함하도록 ForeignKeyConstraint의 자동 생성 렌더링을 바로잡았습니다.

### misc

- **[misc]**

  소스 저장소가 Mercurial에서 Git으로 이전되었습니다.

## 0.5.0

릴리스: Thu Apr 4 2013

참고

Alembic 0.5.0이 제대로 실행되려면 이제 SQLAlchemy 0.7.3 이상의 버전이 필요합니다. 0.6에 대한 지원은 중단되었습니다.

### feature

- **[feature]**

  [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")에 `version_table_schema` 인수를 추가했습니다. `version_table` 인수를 보완하며, 버전 테이블에 대한 선택적 원격 스키마를 설정합니다. Christian Blume님 제공.

  참고: [#76](https://github.com/sqlalchemy/alembic/issues/76)
- **[feature]**

  [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")에 `output_encoding` 옵션을 추가했습니다. `--sql` 모드에서 출력 스트림에 인코딩을 적용하는 데 사용됩니다.

  참고: [#90](https://github.com/sqlalchemy/alembic/issues/90)
- **[feature]**

  기본 키에 대한 ADD CONSTRAINT를 생성하는 [`Operations.create_primary_key()`](ops.md#alembic.operations.Operations.create_primary_key "alembic.operations.Operations.create_primary_key") 작업을 추가했습니다.

  참고: [#93](https://github.com/sqlalchemy/alembic/issues/93)
- **[feature]**

  upgrade 및 downgrade 명령은 버전 번호 옆에 독스트링의 첫 줄을 표시합니다. Hong Minhee님 제공.

  참고: [#115](https://github.com/sqlalchemy/alembic/issues/115)
- **[feature]**

  ”alembic current”에 –head-only 옵션을 추가했습니다. 현재 버전을 출력하며, 이 버전이 헤드인지 아닌지에 따라 “(head)” 기호를 덧붙입니다. Charles-Axel Dein님 제공.
- **[feature]**

  자동 생성 중에 모든 구성 요소의 렌더링을 사용자 정의할 수 있습니다. 특히 [`EnvironmentContext.configure()`](api/runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")의 새로운 `render_item` 인수를 사용하여 사용자 정의 열 및 제약 조건 서브클래스에 대한 특별한 렌더링을 할 수 있습니다.

  참고: [#108](https://github.com/sqlalchemy/alembic/issues/108)

### bug

- **[bug] [postgresql]**

  Postgresql에서 스키마가 포함된 테이블에 대한 RENAME의 형식을 수정했습니다. 스키마 이름은 “TO” 필드에 있으면 안 됩니다.

  참고: [#32](https://github.com/sqlalchemy/alembic/issues/32)
- **[bug] [mssql]**

  `sp_rename` 작업 중에 대상 열 이름에 따옴표가 이중으로 적용되던 버그를 수정했습니다.

  참고: [#109](https://github.com/sqlalchemy/alembic/issues/109)
- **[bug] [mysql] [sqlite]**

  SQLite, MySQL 방언의 transactional_ddl 플래그가 False로 설정되었습니다. MySQL은 이를 지원하지 않으며, SQLite는 지원하지만 현재 pysqlite 드라이버는 지원하지 않습니다.

  참고: [#112](https://github.com/sqlalchemy/alembic/issues/112)
- **[bug]**

  자동 생성은 op.create_table() 안에 “mysql_engine” 등의 추가 테이블 키워드 인수를 렌더링합니다.

  참고: [#110](https://github.com/sqlalchemy/alembic/issues/110)
- **[bug]**

  create_index()가 제약 조건 생성과 별개로 이벤트를 사용하여 모든 Table 객체에 추가되는 열을 제약 조건에 포함하던 버그를 수정했습니다. 이는 0.3.2 버전에서 고유 제약 조건에 대해 수정된 것과 동일한 문제입니다.
- **[bug]**

  argparse와 관련된 Python3.3의 하위 호환되지 않는 회귀를 우회했습니다. 인수 없이 “alembic”을 실행하면 이제 py3.3에서도 이전의 모든 버전과 마찬가지로 유용한 오류가 표시됩니다. Andrey Antukh님 제공.
- **[bug]**

  일관성을 위해 마이그레이션 작업 안의 여러 인수 이름을 변경했습니다. 키워드 인수는 하위 호환성을 위해 이전 이름으로 계속 작동하지만, 필수 위치 인수는 그렇지 않습니다:

  > [`Operations.alter_column()`](ops.md#alembic.operations.Operations.alter_column "alembic.operations.Operations.alter_column") - `name` -> `new_column_name` - 하위 호환성을 위해 이전 이름도 작동합니다.
  >
  > [`Operations.create_index()`](ops.md#alembic.operations.Operations.create_index "alembic.operations.Operations.create_index") - `tablename` -> `table_name` - 위치 인수입니다.
  >
  > [`Operations.drop_index()`](ops.md#alembic.operations.Operations.drop_index "alembic.operations.Operations.drop_index") - `tablename` -> `table_name` - 하위 호환성을 위해 이전 이름도 작동합니다.
  >
  > [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") - `tablename` -> `table_name` - 위치 인수입니다.
  >
  > [`Operations.drop_constraint()`](ops.md#alembic.operations.Operations.drop_constraint "alembic.operations.Operations.drop_constraint") - `type` -> `type_` - 하위 호환성을 위해 이전 이름도 작동합니다

  참고: [#104](https://github.com/sqlalchemy/alembic/issues/104)

### misc

- **[change]**

  Alembic은 더 이상 SQLAlchemy 0.6을 지원하지 않습니다. 최소 버전은 0.7.3이며, 0.7.9부터 완전히 지원됩니다.

## 0.4.2

릴리스: Fri Jan 11 2013

### feature

- **[feature]**

  테스트 모음을 완전히 실행하기 위한 지침이 담긴 README.unittests를 추가했습니다.

  참고: [#96](https://github.com/sqlalchemy/alembic/issues/96)

### bug

- **[bug] [autogenerate]**

  테이블에 추가할 Column이 “.key” 매개변수를 사용하면 자동 생성이 실패하던 버그를 수정했습니다.

  참고: [#99](https://github.com/sqlalchemy/alembic/issues/99)
- **[bug] [sqlite]**

  Boolean이나 Enum 같은 타입이 생성하는 “암시적” 제약 조건은 SQlite에서 실행할 때 ALTER 문을 생성하지 않습니다. SQlite는 열 정의 자체와 별도로 제약 조건을 추가/제거하기 위한 ALTER를 지원하지 않기 때문입니다. SQLite는 열 수준에서 CHECK 제약 조건을 추가하는 것을 지원하지만, 이를 지원하려면 SQLAlchemy를 수정해야 합니다. 이 시나리오에서는 이 제약 조건을 추가할 수 없음을 나타내는 경고가 표시됩니다.

  참고: [#98](https://github.com/sqlalchemy/alembic/issues/98)
- **[bug]**

  ”setup.py test”를 실행할 때 “NoneType” 오류가 발생하는 것을 막기 위해 setup.py에 우회 처리를 추가했습니다.

  참고: [#96](https://github.com/sqlalchemy/alembic/issues/96)
- **[bug]**

  SQLAlchemy 버전이 0.8 미만이면 test_autogenerate:AutogenRenderTest.test_render_fk_constraint_kwarg 안의 각 조건에 append_constraint() 단계를 추가했습니다. 0.8 이전에는 ForeignKeyConstraint가 자동으로 추가되지 않기 때문입니다.

  참고: [#96](https://github.com/sqlalchemy/alembic/issues/96)

## 0.4.1

릴리스: Sun Dec 9 2012

### feature

- **[feature]**

  특정 시작/끝 버전을 지정하지 않고 downgrade –sql을 사용하는 경우를 설명하는 명시적 오류 메시지를 추가했습니다.

  참고: [#66](https://github.com/sqlalchemy/alembic/issues/66)

### bug

- **[bug]**

  ForeignKeyConstraint 옵션 onupdate, ondelete, initially, deferred의 자동 생성 렌더링 지원을 추가했습니다.

  참고: [#92](https://github.com/sqlalchemy/alembic/issues/92)
- **[bug]**

  원본 `Column` 객체에서 autoincrement 플래그가 false로 설정된 경우, 자동 생성은 렌더링된 테이블 메타데이터에 “autoincrement=False”를 포함합니다.

  참고: [#94](https://github.com/sqlalchemy/alembic/issues/94)
- **[bug]**

  operations.create_table() 문서에서 잘못된 “emit_events” 어트리뷰트를 제거했습니다.

  참고: [#81](https://github.com/sqlalchemy/alembic/issues/81)
- **[bug]**

  생성 날짜의 월 부분을 반환하던 file_template의 분 구성 요소를 수정했습니다.

## 0.4.0

릴리스: Mon Oct 01 2012

### feature

- **[feature]**

  대체 스키마에 있는 테이블에 대한 지원이 모든 작업과 자동 생성 기능에 완전히 추가되었습니다. 자동 생성을 사용할 때 Environment.configure()에 include_schemas=True 플래그를 지정하면 자동 생성이 Inspector.get_schema_names()로 찾은 모든 스키마도 스캔합니다. 이는 Postgresql을 포함한 *일부*(전부는 아님) SQLAlchemy 방언에서 지원됩니다. 구현과 테스트 작성에 엄청난 노력을 기울여 주신 Bruno Binet님께 *대단히* 감사드립니다. .

  참고: [#33](https://github.com/sqlalchemy/alembic/issues/33)
- **[feature]**

  다른 프런트엔드가 내장된 인수 파싱을 재사용할 수 있도록 명령줄 실행기를 재사용 가능한 CommandLine 객체로 구성했습니다.

  참고: [#70](https://github.com/sqlalchemy/alembic/issues/70)
- **[feature]**

  ”history”, “init”, “current” 등의 명령의 “print” 출력을 보낼 곳을 제어하는 “stdout” 옵션을 Config에 추가했습니다.

  참고: [#43](https://github.com/sqlalchemy/alembic/issues/43)
- **[feature]**

  AUTO_INCREMENT가 있는 MySQL 열을 변경하고 이 플래그를 활성화하는 지원을 추가했습니다. Moriyoshi Koizumi님 제공.

### bug

- **[bug]**

  심하게 오래된 상태였던 “multidb” 템플릿을 수정했습니다. 이제 이 템플릿은 필요한 여러 upgrade_<xyz>() 메서드를 하드코딩할 필요 없이 구성을 사용해 결정하여 리비전 파일을 생성합니다. 이 작업의 어려운 부분을 맡아 주신 BryceLohr님께 깊이 감사드립니다.

  참고: [#71](https://github.com/sqlalchemy/alembic/issues/71)
- **[bug]**

  버전 디렉터리에서 .py 파일을 확인하던 정규식을 수정하여 모든 .py 파일을 통과시키도록 했습니다. 이전에는 이 디렉터리가 작동하는 방식에 대한 초기 구상에서 비롯된 것으로 보이는 일종의 방어적 검사를 하고 있어, 숫자로 시작하는 이름 같은 다양한 파일 이름 패턴을 금지했습니다.

  참고: [#72](https://github.com/sqlalchemy/alembic/issues/72)
- **[bug]**

  server_default가 생성된 SQL 표현식인 경우 작동하지 않던 server_default의 MySQL 렌더링을 수정했습니다. Moriyoshi Koizumi님 제공.

## 0.3.6

릴리스: Wed Aug 15 2012

### feature

- **[feature]**

  이름을 기준으로 테이블 전체를 자동 생성 과정에 포함하거나 제외하는 콜러블을 지정하는 include_symbol 옵션을 EnvironmentContext.configure()에 추가했습니다.

  참고: [#27](https://github.com/sqlalchemy/alembic/issues/27)
- **[feature]**

  file_template에 year, month, day, hour, minute, second 변수를 추가했습니다.

  참고: [#59](https://github.com/sqlalchemy/alembic/issues/59)
- **[feature]**

  MySQL drop_constraint()에서 인식하는 제약 조건 타입 목록에 ‘primary’를 추가했습니다.
- **[feature]**

  ”revision_environment” 구성 옵션을 사용하지만 SQL 접근은 원하지 않는 사용 사례를 위해 “revision” 명령에 –sql 인수를 추가했습니다.

### bug

- **[bug]**

  전혀 작동하지 않던 자기 참조 외래 키에 대한 create_foreign_key()를 바로잡았습니다.
- **[bug]**

  구성에 ‘script_directory’ 키가 없으면 ‘alembic’ 명령이 유용한 오류 메시지를 보고합니다.

  참고: [#63](https://github.com/sqlalchemy/alembic/issues/63)
- **[bug]**

  Boolean 및 Enum 같은 이른바 “스키마” 타입과 함께 생성/삭제되는 제약 조건을 수정했습니다. postgresql처럼 이러한 타입에 제약 조건을 사용하지 않는 방언을 사용할 때는 alter_column()에 existing_type을 지정하더라도 제약 조건 생성/삭제 로직이 작동하지 않습니다. 또한 existing_type은 전달되고 type_은 전달되지 않은 경우, 즉 타입에 실질적인 변경이 없는 경우 제약 조건은 영향을 받지 않습니다.

  참고: [#62](https://github.com/sqlalchemy/alembic/issues/62)
- **[bug]**

  순서가 맞지 않는 리비전 식별자를 지정할 때의 오류 메시지를 개선하여 “상위” 리비전이 None인 경우를 포괄하고, 메시지를 전반적으로 개선했습니다.

  참고: [#66](https://github.com/sqlalchemy/alembic/issues/66)

## 0.3.5

릴리스: Sun Jul 08 2012

### feature

- **[feature]**

  리터럴 SQL과 SQL 표현식 언어(SQL Expression Language)의 표현식을 모두 포함하여, 자동 생성 업그레이드 안에서 CheckConstraint()의 SQL 렌더링을 구현했습니다.

### bug

- **[bug]**

  리플렉션된 서버 기본값이 올바르게 따옴표로 묶이지 않던 문제를 수정했습니다. 이제 repr()을 사용합니다.

  참고: [#31](https://github.com/sqlalchemy/alembic/issues/31)
- **[bug]**

  Boolean 타입이 있는 테이블에 대해 자동 생성이 업그레이드 측에서 create_table()을 렌더링할 때 불필요한 CheckConstraint()가 생성되던 문제를 수정했습니다.

  참고: [#58](https://github.com/sqlalchemy/alembic/issues/58)

## 0.3.4

릴리스: Sat Jun 02 2012

### bug

- **[bug]**

  ”revision_environment” 기능으로 인해 도입된 명령줄 버그를 수정했습니다.

## 0.3.3

릴리스: Sat Jun 02 2012

### feature

- **[feature]**

  새 구성 인수 “revision_environment=true”를 사용하면 “revision” 명령을 실행할 때 env.py가 무조건 실행되어, 사용자 정의 “template_args”에 의존하는 script.py.mako 템플릿을 지원합니다.
- **[feature]**

  ”revision” 명령을 실행할 때 env.py가 템플릿 컨텍스트에 추가 인수를 넣을 수 있도록 configure()에 “template_args” 옵션을 추가했습니다. 이를 사용하려면 –autogenerate 또는 구성 지시어 “revision_environment=true”가 필요합니다.
- **[feature]**

  버전 테이블의 이름을 구성할 수 있도록 EnvironmentContext.configure()에 version_table 인수를 추가했습니다.

  참고: [#34](https://github.com/sqlalchemy/alembic/issues/34)
- **[feature]**

  ”alembic upgrade +2”, “alembic downgrade -1” 같은 “상대” 마이그레이션 식별자 지원을 추가했습니다. 이 기능은 Atsushi Odagiri님이 제공했습니다.

### bug

- **[bug]**

  op.drop_constraint()에 “type” 인수를 추가하고 MySQL에 대한 완전한 제약 조건 삭제 지원을 구현했습니다. CHECK와 정의되지 않은 타입은 오류를 발생시킵니다. MySQL에서 DROP CONSTRAINT를 실행하려면 제약 조건 타입이 필요합니다.

  참고: [#44](https://github.com/sqlalchemy/alembic/issues/44)
- **[bug]**

  Pypy의 __pycache__ 같은 템플릿 디렉터리 안의 디렉터리가 템플릿의 일부인 파일로 잘못 해석되던 버그를 수정했습니다.

  참고: [#49](https://github.com/sqlalchemy/alembic/issues/49)

## 0.3.2

릴리스: Mon Apr 30 2012

### feature

- **[feature]**

  Oracle에 대한 기본 지원을 추가했습니다. shgoh님 제공.

  참고: [#40](https://github.com/sqlalchemy/alembic/issues/40)
- **[feature]**

  자동 생성에서 UniqueConstraint 지원을 추가했습니다. Atsushi Odagiri님 제공

### bug

- **[bug]**

  열 변경 작업에서 스키마로 한정된 ForeignKey 대상에 대한 지원을 수정했습니다. Alexander Kolov님 제공.
- **[bug]**

  create_unique_constraint()가 제약 조건 생성과 별개로 이벤트를 사용하여 모든 Table 객체에 추가되는 열을 제약 조건에 포함하던 버그를 수정했습니다.

## 0.3.1

릴리스: Sat Apr 07 2012

### bug

- **[bug]**

  bulk_insert() 수정:

  > 1. bulk_insert() 작업은 엔진과 함께 사용할 때 아마도 0.2 시리즈부터 작동하지 않고 있었습니다.
  > 2. 소문자 t 테이블(lower-case-t table)에 대해 매개변수 집합 하나만으로 실행할 때 bulk_insert()가 완료되도록 바로잡아, 이와 관련된 SQLAlchemy 버그 #2461을 우회했습니다.
  > 3. bulk_insert()는 “inline=True”를 사용하여, 단일 행 대량 삽입에서 RETURNING 등의 구문이 호출되지 않도록 합니다.
  > 4. bulk_insert()는 딕셔너리의 리스트를 전달하는지 확인하며, 그렇지 않으면 TypeError 예외를 발생시킵니다.

  참고: [#41](https://github.com/sqlalchemy/alembic/issues/41)

## 0.3.0

릴리스: Thu Apr 05 2012

### feature

- **[feature]**

  alembic.autogenerate.compare_metadata 함수의 형태로 자동 생성의 일부를 공개 API에 추가했습니다.

### misc

- **[general]**

  0.3의 초점은 MigrationContext 및 ScriptDirectory 객체의 더 나은 접근자를 포함하여 Alembic의 공개 API를 정리하고 더 완전하게 문서화하는 것입니다. 이러한 객체에서 공개로 간주되지 않는 메서드에는 밑줄을 붙였고, 공개되어야 하는 메서드는 정리하고 문서화했습니다. 여기에는 다음이 포함됩니다:

  > MigrationContext.get_current_revision()
  > ScriptDirectory.iterate_revisions()
  > ScriptDirectory.get_current_head()
  > ScriptDirectory.get_heads()
  > ScriptDirectory.get_base()
  > ScriptDirectory.generate_revision()

## 0.2.2

릴리스: Mon Mar 12 2012

### feature

- **[feature]**

  모듈 임포트 시점에 op.XYZ 지시어가 호출되면 유용한 오류 메시지를 표시합니다.
- **[feature]**

  op.execute()에 execution_options 매개변수를 추가했습니다. 실행하기 전에 Connection에서 execution_options()를 호출합니다.

  당장의 사용 사례는 SQLAlchemy 0.7.6의 새로운 no_parameters 옵션에 접근할 수 있게 하는 것입니다. 이 옵션은 일부 DBAPI(psycopg2, MySQLdb)가 퍼센트 기호를 이스케이프 없이 그대로 통과시킬 수 있게 하여, DBAPI 실행과 정적 스크립트 생성 간에 상호 호환되는 작업을 제공합니다.
- **[feature]**

  script_location이 콜론을 포함하는 절대 경로가 아닌 URI이면 pkg_resources.resource_filename()으로 해석할 수 있습니다. 이 방식은 Pyramid가 사용하는 것과 동일합니다.

  참고: [#29](https://github.com/sqlalchemy/alembic/issues/29)
- **[feature]**

  ForeignKeyConstraint에 누락되어 있던 onupdate/ondelete 플래그 지원을 추가했습니다. Giacomo Bagnoli님 제공

### bug

- **[bug]**

  라이브러리로 사용할 때 Config가 구성 파일을 찾지 못하면 util.err()를, 따라서 sys.exit()를 부적절하게 직접 호출하던 문제를 수정했습니다.

  참고: [#35](https://github.com/sqlalchemy/alembic/issues/35)
- **[bug]**

  자동 생성은 외래 키 의존성 순서에 따라 CREATE TABLE 및 DROP TABLE 지시어를 내보냅니다.
- **[bug]**

  일부 백엔드에 필요한 ‘tablename’ 매개변수를 drop_index()에 구현했습니다.
- **[bug]**

  setup.py는 Python 2.7/3.2에서 argparse를 설치하지 않습니다
- **[bug]**

  자동 생성 오류 메시지와 관련된 회귀와 Pylons 샘플 템플릿의 다양한 결함을 수정했습니다. 이제 Pylons 샘플 템플릿에는 Engine을 어디에서 가져올지 알려 주어야 합니다. Marcin Kuzminski님 제공

  참고: [#30](https://github.com/sqlalchemy/alembic/issues/30)
- **[bug]**

  SQLAlchemy 0.7.6이 열 이름이 없는 인덱스에 대해 경고하므로, drop_index()는 “Index”를 호출할 때 더미 열이 추가되도록 보장합니다.

## 0.2.1

릴리스: Tue Jan 31 2012

### bug

- **[bug]**

  0.2.0의 회귀인 CHECK 제약 조건 생성을 수정했습니다

  참고: [#26](https://github.com/sqlalchemy/alembic/issues/26)

## 0.2.0

릴리스: Mon Jan 30 2012

### feature

- **[feature]**

  API를 재배치하여 Alembic이 하는 모든 일을 EnvironmentContext, MigrationContext, Operations를 포함한 컨텍스트 객체로 나타낼 수 있게 되었습니다. 이제 다른 라이브러리와 애플리케이션이 전역 구성 변수에 의존하지 않고 “alembic.op” 같은 것을 사용할 수 있습니다. 이 재배치는 기존 마이그레이션이 “from alembic import context”와 “from alembic import op” 패턴을 사용하는 한 문제가 없도록 이루어졌습니다. 이들은 이제 모듈이 아니라 컨텍스트 객체이기 때문입니다.

  참고: [#19](https://github.com/sqlalchemy/alembic/issues/19)
- **[feature]**

  이제 리비전 파일의 이름을 “rev id”와 “slug”의 조합으로 사용자 정의할 수 있으며, 후자는 리비전 메시지를 기반으로 합니다. 기본적으로 새 파일에는 “<rev>_<slug>” 패턴이 사용됩니다. 이것이 작동하려면 새 스크립트 파일에 “revision” 변수가 포함되어야 하며, 이 변수는 더 새로운 script.py.mako 스크립트의 일부입니다.

  참고: [#24](https://github.com/sqlalchemy/alembic/issues/24)
- **[feature]**

  파일 이름 없이 alembic.config.Config를 만들 수 있으며, set_main_option()을 사용하여 값을 추가합니다. 섹션을 추가하는 set_section_option()도 추가했습니다.

  참고: [#23](https://github.com/sqlalchemy/alembic/issues/23)

### bug

- **[bug]**

  명령을 프로그래밍 방식으로 사용하는 것을 더 잘 지원하기 위해 env.py 템플릿이 connection.close()를 호출합니다. 또한 이후에 연결 리소스가 남지 않도록 create_engine()과 함께 NullPool을 사용합니다.

  참고: [#25](https://github.com/sqlalchemy/alembic/issues/25)
- **[bug]**

  config.main() 함수가 전달된 인수를 준수하도록 수정하고, setuptools가 대신 생성해 주므로 더 이상 사용되지 않는 “scripts/alembic”을 제거했습니다.

  참고: [#22](https://github.com/sqlalchemy/alembic/issues/22)
- **[bug]**

  MSSQL에서 열 타입을 변경할 때 “TYPE” 키워드를 포함하지 않도록 수정했습니다.

## 0.1.1

릴리스: Wed Jan 04 2012

### feature

- **[feature]**

  PyPy를 지원합니다.
- **[feature]**

  Python 2.5를 지원하며, __future__.with_statement가 필요합니다
- **[feature]**

  sqlalchemy_module_prefix를 보완하기 위해 configure()에 alembic_module_prefix 인수를 추가했습니다.

  참고: [#18](https://github.com/sqlalchemy/alembic/issues/18)

### bug

- **[bug]**

  파일 핸들이 닫히도록 파일 쓰기 작업을 정리했습니다.
- **[bug]**

  실질적인 마이그레이션이 없는 경우 두 주석 사이에 “pass”가 생성되도록 자동 생성을 수정했습니다.
- **[bug]**

  ”제거 대상” 목록에 있는, 외래 키가 참조하는 테이블이 올바르게 리플렉션되지 못하게 하던 자동 생성 버그를 수정했습니다.

  참고: [#16](https://github.com/sqlalchemy/alembic/issues/16)
- **[bug]**

  create_table()이 자기 참조 외래 키를 올바르게 처리하지 못하던 버그를 수정했습니다

  참고: [#17](https://github.com/sqlalchemy/alembic/issues/17)
- **[bug]**

  자동 생성 지시어의 기본 접두사는 mako 템플릿과 일치하는 “op.”입니다.

  참고: [#18](https://github.com/sqlalchemy/alembic/issues/18)
- **[bug]**

  자동 생성 중에 ForeignKeConstraint에서 따옴표가 렌더링되지 않던 문제를 수정했습니다

  참고: [#14](https://github.com/sqlalchemy/alembic/issues/14)

## 0.1.0

릴리스: Wed Nov 30 2011

- **[no_tags]**

  최초 릴리스. 기능의 상태:
- **[no_tags]**

  Alembic은 적어도 하나의 프로덕션 환경에서 사용되고 있지만, 특히 많은 기능이 누락되었거나 구현되지 않았을 것으로 예상된다는 점에서 이 릴리스 시점에는 여전히 알파 수준 소프트웨어로 간주해야 합니다. 주요 API 변경은 예상되지 않지만 당분간은 아무것도 가정해서는 안 됩니다.

  작성자는 모든 문제, 누락된 기능, 우회 방법 등을 버그 트래커에 *부디* 보고해 주시기를 부탁드립니다.
- **[no_tags]**

  Python 3를 지원하며 테스트를 마쳤습니다.
- **[no_tags]**

  ”Pylons” 및 “MultiDB” 환경 템플릿은 직접 테스트되지 않았습니다. 이들은 필요에 따라 수정할 샘플로 간주해야 합니다. 다만 다중 데이터베이스 지원 자체는 충분히 테스트되었습니다.
- **[no_tags]**

  Postgresql 및 MS SQL Server 환경은 프로덕션 환경에서 몇 주 동안 테스트되었습니다. 특히 SQL Server에서 기본값이나 제약 조건을 가진 열을 완전히 자동으로 삭제할 수 있도록 몇 가지 복잡한 우회 방법을 구현했습니다.
- **[no_tags]**

  MySQL의 어색한 열 수정 방식을 수용하는 것을 포함하여 MySQL 지원도 기본적인 수준으로 구현되었습니다.
- **[no_tags]**

  이 세 가지에 포함되지 않는 다른 데이터베이스 환경은 *전혀* 테스트되지 *않았습니다*. 여기에는 Firebird, Oracle, Sybase가 포함됩니다. 이러한 백엔드에 대한 지원을 추가하는 것은 간단할 것입니다. 누락되거나 잘못된 모든 동작을 버그 트래커에 보고해 주십시오! 패치는 환영하지만 선택 사항입니다. 대상 데이터베이스가 기대하는 정확한 형식만 알려 주시면 됩니다.
- **[no_tags]**

  백엔드로서의 SQLite는 기존 데이터베이스의 스키마 변경을 거의 지원하지 않습니다. 작성자는 마이그레이션 상황에서 SQLite를 사용하지 않을 것을 강력히 권장합니다. SQLite 데이터베이스를 중간 형식으로 덤프한 다음 새 스키마로 다시 덤프하십시오. 개발 환경의 경우 개발용 설치 프로그램이 전체 DB를 처음부터 구축해야 합니다. 아니면 단순하지 않은 스키마에 훨씬 더 나은 데이터베이스인 Postgresql을 사용하십시오. SQLite에서 완전한 ALTER를 지원해 달라는 요청은 SQLite의 버그 트래커인 <http://www.sqlite.org/src/wiki?name=Bug+Reports> 에 보고해야 합니다. Alembic은 “테이블 이름을 임시 테이블로 변경한 다음 데이터를 새 테이블로 복사하는” 우회 방법을 구현하지 않을 것이기 때문입니다. Alembic은 언젠가 이러한 명령을 직접 구현할 수 있도록 확장 가능한 API를 제공할 것이라는 점에 유의하십시오.
- **[no_tags]**

  잘 테스트된 지시어에는 테이블 추가/삭제와 열 추가/삭제가 있으며, 추가 CHECK 제약 조건을 생성하는 SQLAlchemy “스키마” 타입, 즉 Boolean, Enum에 대한 지원도 포함됩니다. 여기에 포함되지 않은 테이블 이름 변경 등의 다른 지시어는 프로덕션에서 충분히 테스트되지 *않았습니다*.
- **[no_tags]**

  ”온라인” 마이그레이션과 “오프라인” 마이그레이션(후자는 DBA에게 넘겨줄 SQL 스크립트를 생성하는 것)은 모두 Postgresql과 SQL Server에 대해 프로덕션에서 충분히 테스트되었습니다.
- **[no_tags]**

  열 타입, 기본값 상태, nullable 수정은 PG, MSSQL, MySQL 전반에서 작동하며 테스트되었지만, 아직 프로덕션 사용에서 널리 테스트되지는 않았습니다.
- **[no_tags]**

  시퀀스 생성/추가 등 많은 마이그레이션이 아직 아예 없습니다. 우회 방법으로 누락된 것에는 execute()를 사용할 수 있지만, 새로운 기능이나 누락된 동작에 대한 티켓을 올려 주시기를 강력히 권장합니다.
- **[no_tags]**

  자동 생성 기능은 구현되어 테스트되었지만, 프로덕션 환경에서는 조금만 테스트되었습니다. 특히 타입 및 서버 기본값 변경 감지는 선택 사항이며 기본적으로 꺼져 있습니다. 콜러블로 사용자 정의할 수도 있습니다. 두 기능 모두 작동하지만 예상치 못한 결과가 있을 수 있습니다. 특히 아직 우회되지 않은 BIT/TINYINT와 boolean 간의 차이, 그리고 데이터베이스가 기본값을 다시 보고할 때 수행하는 형식 변경이 그렇습니다. 활성화하면 PG 방언은 비교할 두 기본값을 실행하여 동등한지 확인합니다. 다른 백엔드도 같은 작업을 해야 할 수 있습니다.

  자동 생성 기능은 어떤 경우든 직접 손봐야 하는 “후보” 명령만 생성하므로, 여전히 유용한 기능이며 안전하게 사용할 수 있습니다. 자동 생성의 누락되거나 깨진 기능을 보고해 주십시오! 이는 훌륭한 기능이 될 것이며 SQLAlchemy의 리플렉션 서비스도 개선할 것입니다.
- **[no_tags]**

  ASCII가 아닌 테이블, 열, 제약 조건 이름에 대한 지원은 거의 존재하지 않습니다. SQLAlchemy 자체가 유니코드 식별자를 지원하므로 이 또한 간단히 추가할 수 있는 기능입니다. 완전히 지원하려면 Alembic 자체에서 로깅, 키로 열을 식별하는 부분 등을 수정해야 할 것입니다.
