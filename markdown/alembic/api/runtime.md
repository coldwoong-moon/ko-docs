<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/runtime.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 런타임 객체

Alembic의 “런타임”은 [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")와 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 객체로 이루어집니다. 명령이 `env.py` 스크립트를 로드하고 마이그레이션 작업이 진행될 때 이 객체들이 사용됩니다.

## 환경 컨텍스트

[`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext") 클래스는 `env.py` 스크립트 안에서 사용하는 API의 대부분을 제공합니다. `env.py` 안에서, 인스턴스화된 [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")는 `alembic.context`라는 특별한 *프록시 모듈*을 통해 사용할 수 있습니다. 즉, 일반 Python 모듈처럼 `alembic.context`를 임포트할 수 있으며, 여기서 호출하는 각 이름은 최종적으로 현재 사용 중인 [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")로 전달됩니다.

특히 `env.py` 안에서 사용하는 핵심 메서드는 데이터베이스에 접근하는 방법에 관한 모든 세부 사항을 설정하는 [`EnvironmentContext.configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")입니다.

***class* alembic.runtime.environment.EnvironmentContext(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *script: [ScriptDirectory](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")*, *kw: Any*)**
  `env.py` 스크립트에서 사용할 수 있는 설정 파사드입니다.

  [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")는 대부분의 Alembic 명령이 호출하는 `env.py` 스크립트의 컨텍스트에서, 더 실무적인 객체인 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")와 [`Config`](config.md#alembic.config.Config "alembic.config.Config")의 일부 측면에 대한 *파사드* 역할을 합니다.

  [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")는 보통 [`alembic.command`](commands.md#module-alembic.command "alembic.command")의 명령이 실행될 때 인스턴스화됩니다. 그런 다음 명령의 범위 동안 `alembic.context` 모듈에서 자신을 사용할 수 있게 합니다. `env.py` 스크립트 안에서는 이 모듈을 임포트하여 현재 [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")를 사용할 수 있습니다.

  [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")는 프로그래밍 방식 사용도 지원합니다. 이 수준에서는 Python 컨텍스트 관리자로 동작합니다. 즉, `with:` 문으로 사용하도록 만들어졌습니다. [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")의 일반적인 사용법은 다음과 같습니다:

  ```python
  from alembic.config import Config
  from alembic.script import ScriptDirectory

  config = Config()
  config.set_main_option("script_location", "myapp:migrations")
  script = ScriptDirectory.from_config(config)

  def my_function(rev, context):
      '''do something with revision "rev", which
      will be the current database revision,
      and "context", which is the MigrationContext
      that the env.py will create'''

  with EnvironmentContext(
      config,
      script,
      fn=my_function,
      as_sql=False,
      starting_rev="base",
      destination_rev="head",
      tag="sometag",
  ):
      script.run_env()
  ```

  위 스크립트는 마이그레이션 환경 안의 `env.py` 스크립트를 호출합니다. `env.py`가 [`MigrationContext.run_migrations()`](#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")를 호출하면, 위의 `my_function()` 함수가 컨텍스트 자체와 데이터베이스의 현재 리비전을 받아 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에 의해 호출됩니다.

  참고

  마이그레이션 스크립트를 본격적으로 호출하는 경우를 제외한 대부분의 API 사용에서는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")와 [`ScriptDirectory`](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory") 객체를 직접 만들어 사용할 수 있습니다. [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext") 객체는 마이그레이션 환경에 있는 `env.py` 모듈을 실제로 호출해야 할 때*만* 필요합니다.

  새 [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")를 생성합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **script** – [`ScriptDirectory`](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory") 인스턴스입니다.
    - ****kw** – [`EnvironmentContext.configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")를 호출할 때 최종적으로 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에 전달될 키워드 옵션입니다.

  **begin_transaction() → _ProxyTransaction | [ContextManager](../../python/library/typing.md#typing.ContextManager "(Python v3.15에서)")[[None](../../python/builtins/constants.md#None "(Python v3.15에서)"), [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")]**
    환경의 오프라인 설정과 트랜잭션 DDL 설정에 따라 정의되는 “트랜잭션” 안에 작업을 감싸는 컨텍스트 관리자를 반환합니다.

    e.g.:

    ```python
    with context.begin_transaction():
        context.run_migrations()
    ```

    [`begin_transaction()`](#alembic.runtime.environment.EnvironmentContext.begin_transaction "alembic.runtime.environment.EnvironmentContext.begin_transaction")은 호출하는 상황과 관계없이 “올바르게 동작”하도록 만들어졌습니다.

    - [`is_transactional_ddl()`](#alembic.runtime.environment.EnvironmentContext.is_transactional_ddl "alembic.runtime.environment.EnvironmentContext.is_transactional_ddl")이 `False`이면, 트랜잭션 상태나 지시자를 만들지 않는 “아무것도 하지 않는” 컨텍스트 관리자를 반환합니다.
    - [`is_offline_mode()`](#alembic.runtime.environment.EnvironmentContext.is_offline_mode "alembic.runtime.environment.EnvironmentContext.is_offline_mode")가 `True`이면, [`DefaultImpl.emit_begin()`](ddl.md#alembic.ddl.impl.DefaultImpl.emit_begin "alembic.ddl.impl.DefaultImpl.emit_begin")과 [`DefaultImpl.emit_commit()`](ddl.md#alembic.ddl.impl.DefaultImpl.emit_commit "alembic.ddl.impl.DefaultImpl.emit_commit") 메서드를 호출하는 컨텍스트 관리자를 반환합니다. 이 메서드들은 대상 백엔드가 렌더링하는 대로 출력 스트림에 문자열 지시자 `BEGIN`과 `COMMIT`을 만듭니다(예: SQL Server는 `BEGIN TRANSACTION`을 내보냅니다).
    - 그 밖의 경우에는 현재 온라인 연결에 대해 [`sqlalchemy.engine.Connection.begin()`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection.begin "(SQLAlchemy v2.1에서)")을 호출하며, 이는 [`sqlalchemy.engine.Transaction`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Transaction "(SQLAlchemy v2.1에서)") 객체를 반환합니다. 이 객체는 실제 트랜잭션을 구분하며 그 자체로 컨텍스트 관리자이고, 예외가 발생하면 롤백합니다.

    더 구체적인 트랜잭션 요구 사항이 있는 사용자 지정 `env.py` 스크립트는 물론 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")을 직접 조작하여 “온라인” 모드에서 트랜잭션 상태를 만들 수 있습니다.

  **config*: [Config](config.md#alembic.config.Config "alembic.config.Config")* *= None***
    설정 파일의 내용과 그 안에서 프로그래밍 방식으로 설정한 다른 변수를 나타내는 [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.

  **configure(*connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *url: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | URL | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *transactional_ddl: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *transaction_per_migration: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *output_buffer: TextIO | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *starting_rev: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *tag: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *template_args: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *render_as_batch: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *target_metadata: MetaData | Sequence[MetaData] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *include_name: IncludeNameFn | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *include_object: IncludeObjectFn | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *include_schemas: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *process_revision_directives: [None](../../python/builtins/constants.md#None "(Python v3.15에서)") | ProcessRevisionDirectiveFn = None*, *compare_type: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | CompareType = True*, *compare_server_default: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | CompareServerDefault = False*, *render_item: RenderItemFn | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *literal_binds: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *upgrade_token: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'upgrades'*, *downgrade_token: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'downgrades'*, *alembic_module_prefix: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'op.'*, *sqlalchemy_module_prefix: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'sa.'*, *user_module_prefix: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *on_version_apply: OnVersionApplyFn | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *autogenerate_plugins: Sequence[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    일련의 마이그레이션 스크립트에 데이터베이스 연결과 다른 설정을 제공할 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 이 [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext") 안에 설정합니다.

    [`EnvironmentContext`](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")의 많은 메서드는 최종적으로 데이터베이스에 접근하거나 최소한 사용 중인 방언에 접근해야 하므로, 동작하려면 이 메서드가 먼저 호출되어 있어야 합니다. 그런 메서드는 문서에 그렇게 표시되어 있습니다.

    [`configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")에 중요한 것은 어떤 종류의 데이터베이스 방언을 사용하는지 판단할 수단입니다. 그 데이터베이스에 대한 실제 연결은 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 “온라인” 모드로 사용할 때만 필요합니다.

    [`is_offline_mode()`](#alembic.runtime.environment.EnvironmentContext.is_offline_mode "alembic.runtime.environment.EnvironmentContext.is_offline_mode") 함수가 `True`를 반환하면 여기에 연결이 필요하지 않습니다. 그렇지 않으면 `connection` 매개변수가 [`sqlalchemy.engine.Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")의 인스턴스로 있어야 합니다.

    이 함수는 보통 마이그레이션 환경 안의 `env.py` 스크립트에서 호출합니다. 한 번의 호출에서 여러 번 호출할 수 있습니다. 가장 최근에 이 함수를 호출할 때 사용한 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")이 다음 [`run_migrations()`](#alembic.runtime.environment.EnvironmentContext.run_migrations "alembic.runtime.environment.EnvironmentContext.run_migrations") 호출에서 사용됩니다.

    일반 매개변수:

    **매개변수:**
      - **connection** – “온라인” 모드에서 SQL 실행에 사용할 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")입니다. 있으면 사용 중인 방언의 유형을 판단하는 데도 사용됩니다.
      - **url** – 문자열 데이터베이스 url 또는 [`sqlalchemy.engine.url.URL`](https://docs.sqlalchemy.org/en/21/core/engines/#sqlalchemy.engine.URL "(SQLAlchemy v2.1에서)") 객체입니다. `connection`을 전달하지 않으면 여기서 사용할 방언의 유형을 도출합니다.
      - **dialect_name** – “postgresql”, “mssql” 같은 방언의 문자열 이름입니다. `connection`과 `url`을 전달하지 않으면 여기서 사용할 방언의 유형을 도출합니다.
      - **dialect_opts** – 방언 생성자에 전달할 옵션의 딕셔너리입니다.
      - **transactional_ddl** – “트랜잭션” DDL의 사용을 강제로 켜거나 끕니다. 지정하지 않으면 사용 중인 방언이 지원하는지에 따라 기본값이 정해집니다.
      - **transaction_per_migration** – True이면 실행할 전체 마이그레이션이 아니라 각 마이그레이션 스크립트를 하나의 트랜잭션 안에 둡니다.
      - **output_buffer** – `--sql` 옵션을 사용하여 SQL 스크립트를 생성할 때 텍스트 출력에 사용할, 파일과 비슷한 객체입니다. 여기에 전달하지 않고 [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체에도 없으면 기본값은 `sys.stdout`입니다. 여기의 값은 [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체의 값을 재정의합니다.
      - **output_encoding** – `--sql`을 사용하여 SQL 스크립트를 생성할 때 문자열 출력에 이 인코딩을 적용합니다.
      - **literal_binds** –

        `--sql`을 사용하여 SQL 스크립트를 생성할 때 `literal_binds` 플래그를 컴파일러에 전달하여, 보통 바인드 매개변수가 될 리터럴 값을 일반 문자열로 변환합니다.

        경고

        방언은 보통 자동 리터럴 생성에서 문자열과 숫자 같은 단순한 데이터 타입만 처리할 수 있습니다. 날짜, 간격 같은 데이터 타입은 여전히 직접 형식을 지정해야 할 수 있으며, 보통 [`Operations.inline_literal()`](../ops.md#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal")을 사용합니다.

        참고

        이 기능을 지원하지 않는 0.8 이전의 SQLAlchemy 버전에서는 `literal_binds` 플래그가 무시됩니다.

        더 보기

        [`Operations.inline_literal()`](../ops.md#alembic.operations.Operations.inline_literal "alembic.operations.Operations.inline_literal")
      - **starting_rev** – `--sql` 모드를 사용할 때 “시작 리비전” 인수를 재정의합니다.
      - **tag** – 사용자 지정 `env.py` 스크립트에서 사용할 문자열 태그입니다. `--tag` 옵션으로 설정하며 여기서 재정의할 수 있습니다.
      - **template_args** – “revision” 명령을 실행할 때 템플릿 인수 환경에 추가될 템플릿 인수의 딕셔너리입니다. “revision” 명령 안에서 스크립트 환경은 –autogenerate 옵션을 사용하거나 alembic.ini 파일에 “revision_environment=true” 옵션이 있을 때만 실행됩니다.
      - **version_table** – Alembic 버전 테이블의 이름입니다. 기본값은 `'alembic_version'`입니다.
      - **version_table_schema** – 버전 테이블을 둘 스키마로, 선택 사항입니다.
      - **version_table_pk** – 불리언으로, Alembic 버전 테이블의 “value” 열에 기본 키 제약 조건을 사용할지 여부입니다. 테이블이 처음 만들어질 때만 적용됩니다. 기본값은 True입니다. False로 설정할 필요는 없어야 하며, 하위 호환성을 위해 존재합니다.
      - **on_version_apply** –

        각 마이그레이션 단계마다 실행할 콜러블 또는 콜러블의 모음입니다. 콜러블은 주어진 순서대로 마이그레이션 단계마다 한 번씩, 해당 작업이 적용된 뒤 트랜잭션이 완료되기 전에 실행됩니다. 각 콜러블은 위치 인수를 받지 않으며 다음 키워드 인수를 받습니다.

        - `ctx`: 마이그레이션을 실행하는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")
        - `step`: 현재 적용 중인 단계를 나타내는 `MigrationInfo`
        - `heads`: 현재 head를 나타내는 버전 문자열의 모음
        - `run_args`: [`run_migrations()`](#alembic.runtime.environment.EnvironmentContext.run_migrations "alembic.runtime.environment.EnvironmentContext.run_migrations")에 전달된 `**kwargs`.

    `alembic revision`을 `--autogenerate` 기능과 함께 실행할 때, autogenerate 기능에만 해당하는 매개변수:

    **매개변수:**
      - **target_metadata** – 자동 생성 중에 참조할 [`sqlalchemy.schema.MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체 또는 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)") 객체의 시퀀스입니다. 각 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")에 있는 테이블을 대상 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")에서 로컬로 사용할 수 있는 것과 비교하여 후보 업그레이드/다운그레이드 작업을 만듭니다.
      - **compare_type** –

        autogenerate 작업 중의 타입 비교 동작을 나타냅니다. 기본값은 타입 비교를 켜는 `True`이며, 대부분의 백엔드에서 정확도가 좋습니다. 예와 다른 타입 비교 옵션에 관한 정보는 [타입 비교하기](../autogenerate.md#compare-types)를 참고하세요. `False`로 설정하면 타입 비교를 비활성화합니다. 콜러블을 전달하여 사용자 지정 타입 비교를 제공할 수도 있으며, 추가 세부 사항은 [타입 비교하기](../autogenerate.md#compare-types)를 참고하세요.

        버전 1.12.0에서 변경: [`EnvironmentContext.configure.compare_type`](#alembic.runtime.environment.EnvironmentContext.configure.params.compare_type "alembic.runtime.environment.EnvironmentContext.configure")의 기본값이 `True`로 변경되었습니다.

        더 보기

        [타입 비교하기](../autogenerate.md#compare-types)

        [`EnvironmentContext.configure.compare_server_default`](#alembic.runtime.environment.EnvironmentContext.configure.params.compare_server_default "alembic.runtime.environment.EnvironmentContext.configure")
      - **compare_server_default** –

        autogenerate 작업 중의 서버 기본값 비교 동작을 나타냅니다. 기본값은 서버 기본값 비교를 비활성화하는 `False`입니다. `True`로 설정하면 서버 기본값 비교를 켜며, 정확도는 백엔드에 따라 다릅니다.

        서버 기본값 비교 동작을 사용자 지정하려면 autogenerate 작업 중에 서버 기본값 비교를 필터링할 수 있는 콜러블을 지정할 수 있습니다. 이 콜러블의 형식은 다음과 같습니다:

        ```python
        def my_compare_server_default(context, inspected_column,
                    metadata_column, inspected_default, metadata_default,
                    rendered_metadata_default):
            # return True if the defaults are different,
            # False if not, or None to allow the default implementation
            # to compare these defaults
            return None

        context.configure(
            # ...
            compare_server_default = my_compare_server_default
        )
        ```

        `inspected_column`은 [`sqlalchemy.engine.reflection.Inspector.get_columns()`](https://docs.sqlalchemy.org/en/21/core/reflection/#sqlalchemy.engine.reflection.Inspector.get_columns "(SQLAlchemy v2.1에서)")가 반환하는 딕셔너리 구조이고, `metadata_column`은 로컬 모델 환경의 [`sqlalchemy.schema.Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")입니다.

        반환값이 `None`이면 기본 서버 기본값 비교를 진행하도록 허용한다는 뜻입니다. Postgresql 같은 일부 백엔드는 동등성을 비교하기 위해 실제로 데이터베이스 측에서 두 기본값을 실행합니다.

        더 보기

        [`EnvironmentContext.configure.compare_type`](#alembic.runtime.environment.EnvironmentContext.configure.params.compare_type "alembic.runtime.environment.EnvironmentContext.configure")
      - **include_name** –

        데이터베이스에서 리플렉션된 모든 객체에 대해 이름을 바탕으로 `True`나 `False`를 반환할 기회를 얻는 콜러블 함수입니다. [`EnvironmentContext.configure.include_schemas`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure") 플래그가 `True`로 설정된 경우 데이터베이스 스키마 이름도 포함됩니다.

        이 함수는 다음 위치 인수를 받습니다.

        - `name`: 스키마 이름이나 테이블 이름 같은 객체의 이름입니다. 데이터베이스 연결의 기본 스키마 이름을 나타낼 때는 `None`입니다.
        - `type`: 객체의 유형을 설명하는 문자열입니다. 현재 `"schema"`, `"table"`, `"column"`, `"index"`, `"unique_constraint"`, `"foreign_key_constraint"` 중 하나입니다
        - `parent_names`: 주어진 이름을 기준으로 한 “부모” 객체 이름의 딕셔너리입니다. 이 딕셔너리의 키에는 `"schema_name"`, `"table_name"`, `"schema_qualified_table_name"`이 포함될 수 있습니다.

        E.g.:

        ```python
        def include_name(name, type_, parent_names):
            if type_ == "schema":
                return name in ["schema_one", "schema_two"]
            else:
                return True

        context.configure(
            # ...
            include_schemas = True,
            include_name = include_name
        )
        ```

        더 보기

        [자동 생성할 대상 제어하기](../autogenerate.md#autogenerate-include-hooks)

        [`EnvironmentContext.configure.include_object`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure")

        [`EnvironmentContext.configure.include_schemas`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure")
      - **include_object** –

        모든 객체에 대해 `True`나 `False`를 반환할 기회를 얻는 콜러블 함수로, 주어진 객체를 autogenerate 대상으로 고려해야 하는지를 나타냅니다.

        이 함수는 다음 위치 인수를 받습니다.

        - `object`: [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)"), [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)"), [`Index`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.Index "(SQLAlchemy v2.1에서)"), [`UniqueConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.UniqueConstraint "(SQLAlchemy v2.1에서)"), [`ForeignKeyConstraint`](https://docs.sqlalchemy.org/en/21/core/constraints/#sqlalchemy.schema.ForeignKeyConstraint "(SQLAlchemy v2.1에서)") 객체 같은 [`SchemaItem`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.SchemaItem "(SQLAlchemy v2.1에서)") 객체
        - `name`: 객체의 이름입니다. 보통 `object.name`으로 얻을 수 있습니다.
        - `type`: 객체의 유형을 설명하는 문자열입니다. 현재 `"table"`, `"column"`, `"index"`, `"unique_constraint"`, `"foreign_key_constraint"` 중 하나입니다
        - `reflected`: 주어진 객체가 테이블 리플렉션을 바탕으로 만들어졌으면 `True`, 로컬 `MetaData` 객체에서 왔으면 `False`입니다.
        - `compare_to`: 비교 대상이 되는 객체가 있으면 그 객체이고, 없으면 `None`입니다.

        E.g.:

        ```python
        def include_object(object, name, type_, reflected, compare_to):
            if (type_ == "column" and
                not reflected and
                object.info.get("skip_autogenerate", False)):
                return False
            else:
                return True

        context.configure(
            # ...
            include_object = include_object
        )
        ```

        [`EnvironmentContext.configure.include_schemas`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure")가 `True`로 설정되어 있을 때 대상 데이터베이스에서 특정 스키마를 제외하는 사용 사례에서는, 훅에 전달되는 각 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)") 객체의 [`schema`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table.schema "(SQLAlchemy v2.1에서)") 어트리뷰트를 확인할 수 있습니다. 하지만 [`EnvironmentContext.configure.include_name`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure") 훅을 사용하여 객체를 리플렉션하기 전에 스키마를 필터링하는 편이 훨씬 더 효율적입니다.

        더 보기

        [자동 생성할 대상 제어하기](../autogenerate.md#autogenerate-include-hooks)

        [`EnvironmentContext.configure.include_name`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure")

        [`EnvironmentContext.configure.include_schemas`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_schemas "alembic.runtime.environment.EnvironmentContext.configure")
      - **render_as_batch** –

        True이면 테이블 안의 요소를 변경하는 명령을 `with batch_alter_table():` 지시자 아래에 두어 배치 마이그레이션이 수행되게 합니다.

        더 보기

        [SQLite와 그 밖의 데이터베이스에서 “배치” 마이그레이션 실행하기](../batch.md#batch-migrations)
      - **include_schemas** –

        True이면 autogenerate는 SQLAlchemy [`get_schema_names()`](https://docs.sqlalchemy.org/en/21/core/reflection/#sqlalchemy.engine.reflection.Inspector.get_schema_names "(SQLAlchemy v2.1에서)") 메서드로 찾은 모든 스키마를 스캔하고, 그 모든 스키마에서 발견된 테이블의 모든 차이를 포함합니다. 이 옵션을 사용할 때는 [`EnvironmentContext.configure.include_name`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure") 매개변수도 사용하여 포함될 테이블/스키마를 필터링하는 콜러블을 지정하고 싶을 수 있습니다.

        더 보기

        [자동 생성할 대상 제어하기](../autogenerate.md#autogenerate-include-hooks)

        [`EnvironmentContext.configure.include_name`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_name "alembic.runtime.environment.EnvironmentContext.configure")

        [`EnvironmentContext.configure.include_object`](#alembic.runtime.environment.EnvironmentContext.configure.params.include_object "alembic.runtime.environment.EnvironmentContext.configure")
      - **render_item** –

        열, 제약 조건, 타입 등 모든 스키마 항목이 autogenerate에서 렌더링되는 방식을 재정의하는 데 사용할 수 있는 콜러블입니다. 콜러블은 객체의 유형을 설명하는 문자열, 객체, autogen 컨텍스트를 받습니다. False를 반환하면 기본 렌더링 방법을 사용합니다. None을 반환하면 항목이 Table 구성 요소의 컨텍스트에서 렌더링되지 않습니다. 즉, op.create_table() 안에서 열이나 제약 조건을 건너뛰는 데 사용할 수 있습니다:

        ```python
        def my_render_column(type_, col, autogen_context):
            if type_ == "column" and isinstance(col, MySpecialCol):
                return repr(col)
            else:
                return False

        context.configure(
            # ...
            render_item = my_render_column
        )
        ```

        유형 문자열에 사용할 수 있는 값에는 `"column"`, `"primary_key"`, `"foreign_key"`, `"unique"`, `"check"`, `"type"`, `"server_default"`가 있습니다.

        더 보기

        [타입 자체의 렌더링에 영향 주기](../autogenerate.md#autogen-render-types)
      - **upgrade_token** – autogenerate가 완료되면, `script.py.mako`가 렌더링될 때 후보 업그레이드 작업의 텍스트가 이 템플릿 변수에 들어 있습니다. 기본값은 `upgrades`입니다.
      - **downgrade_token** – autogenerate가 완료되면, `script.py.mako`가 렌더링될 때 후보 다운그레이드 작업의 텍스트가 이 템플릿 변수에 들어 있습니다. 기본값은 `downgrades`입니다.
      - **alembic_module_prefix** – autogenerate가 Alembic [`alembic.operations`](../ops.md#module-alembic.operations "alembic.operations") 구성 요소를 참조할 때 이 접두사를 사용합니다(예: `op.create_table`). 기본값은 “`op.`”입니다. 접두사가 없음을 나타내려면 `None`일 수 있습니다.
      - **sqlalchemy_module_prefix** – autogenerate가 SQLAlchemy [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")이나 타입 클래스를 참조할 때 이 접두사를 사용합니다(예: `sa.Column("somename", sa.Integer)`). 기본값은 “`sa.`”입니다. 접두사가 없음을 나타내려면 `None`일 수 있습니다. 방언별 타입을 렌더링할 때 autogenerate는 `mssql.BIT()`, `postgresql.UUID()`처럼 방언 모듈 이름을 사용하여 렌더링합니다.
      - **user_module_prefix** –

        autogenerate가 모듈 이름이 `sqlalchemy` 네임스페이스 아래에 있지 않은 SQLAlchemy 타입(예: `TypeEngine`)을 참조할 때 autogenerate 안에서 이 접두사를 사용합니다. 기본값인 `None`으로 두면 타입의 `__module__` 어트리뷰트를 사용하여 임포트 모듈을 렌더링합니다. 모듈 재구성에 대비하여 마이그레이션 파일을 미래에도 안전하게 하려면, 이를 설정하고 모든 사용자 지정 타입을 고정된 모듈 공간에서 사용할 수 있게 하는 것이 좋습니다.

        더 보기

        [모듈 접두사 제어하기](../autogenerate.md#autogen-module-prefix)
      - **process_revision_directives** –

        autogenerate나 일반 “revision” 작업의 최종 결과를 나타내는 구조를 전달받는 콜러블 함수입니다. 이 구조를 조작하여 `alembic revision` 명령이 최종적으로 새 리비전 스크립트를 출력하는 방식에 영향을 줄 수 있습니다. 콜러블의 구조는 다음과 같습니다:

        ```python
        def process_revision_directives(context, revision, directives):
            pass
        ```

        `directives` 매개변수는 생성할 리비전 파일을 나타내는 단일 [`MigrationScript`](operations.md#alembic.operations.ops.MigrationScript "alembic.operations.ops.MigrationScript") 지시자가 들어 있는 Python 리스트입니다. 이 리스트와 그 내용은 자유롭게 수정하여 어떤 명령 집합이든 만들 수 있습니다. [리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision) 절에서 그 예를 보여 줍니다. `context` 매개변수는 사용 중인 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")이고, `revision`은 데이터베이스의 현재 리비전을 나타내는 리비전 식별자의 튜플입니다.

        `alembic revision`에 `--autogenerate` 옵션을 전달하면 콜러블이 항상 호출됩니다. `--autogenerate`를 전달하지 않으면 Alembic 설정에서 `revision_environment` 변수가 True로 설정된 경우에만 콜러블이 호출되며, 이때 주어진 `directives` 컬렉션에는 `.upgrade_ops`와 `.downgrade_ops`에 빈 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")와 [`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 컬렉션이 들어 있습니다. `--autogenerate` 옵션 자체는 `context.config.cmd_opts.autogenerate`를 검사하여 추론할 수 있습니다.

        콜러블 함수는 선택적으로 [`Rewriter`](autogenerate.md#alembic.autogenerate.rewriter.Rewriter "alembic.autogenerate.rewriter.Rewriter") 객체의 인스턴스일 수 있습니다. 이것은 autogenerate 흐름 재작성 함수를 만드는 일을 돕는 도우미 객체입니다.

        더 보기

        [리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision)

        [Rewriter를 사용한 세밀한 Autogenerate 생성](autogenerate.md#autogen-rewriter)

        [`command.revision.process_revision_directives`](commands.md#alembic.command.revision.params.process_revision_directives "alembic.command.revision")
      - **autogenerate_plugins** –

        이 autogenerate 실행에 참여할 “플러그인”의 문자열 이름 리스트입니다. 기본값은 Alembic의 기본 자동 생성 플러그인을 사용함을 나타내는 리스트 `["alembic.autogenerate.*"]`입니다. 소수의 플러그인은 명시적으로 선택해야 하며, 이 와일드카드와 일치하지 않도록 `alembic.autogenerate.` 네임스페이스 밖에 이름이 지정되어 있어 명시적으로 이름을 적어야 합니다. [선택적 플러그인](plugins.md#plugins-opt-in)을 참고하세요.

        이 매개변수를 사용하는 방법에 대한 전체 배경 설명은 [env.py에서 Autogenerate 플러그인 활성화하기](plugins.md#plugins-autogenerate) 절을 참고하세요.

        버전 1.18.0에 추가: autogenerate 비교 지시자를 위한 새 플러그인 시스템을 추가했습니다.

        더 보기

        [env.py에서 Autogenerate 플러그인 활성화하기](plugins.md#plugins-autogenerate) - autogenerate 플러그인 활성화/비활성화에 관한 배경 설명

        [플러그인](plugins.md#alembic-plugins-toplevel) - 플러그인 시스템의 소개와 문서

    개별 백엔드에만 해당하는 매개변수:

    **매개변수:**
      - **mssql_batch_separator** – 오프라인 SQL Server 마이그레이션을 생성할 때 각 문 사이에 놓일 “배치 구분자”입니다. 기본값은 `GO`입니다. 이는 각 문 끝에 관례적으로 붙는 세미콜론 `;`에 추가되는 것입니다. SQL Server는 “배치 구분자”를 개별 문 실행의 끝을 나타내는 것으로 간주하며, 서로 의존하는 특정 작업을 한 단계로 묶을 수 없습니다.
      - **oracle_batch_separator** – 오프라인 Oracle 마이그레이션을 생성할 때 각 문 사이에 놓일 “배치 구분자”입니다. 기본값은 `/`입니다. Oracle은 다른 대부분의 백엔드처럼 문 사이에 세미콜론을 추가하지 않습니다.

  **execute(*sql: Executable | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *execution_options: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 변경 컨텍스트를 사용하여 주어진 SQL을 실행합니다.

    [`execute()`](#alembic.runtime.environment.EnvironmentContext.execute "alembic.runtime.environment.EnvironmentContext.execute")의 동작은 [`Operations.execute()`](../ops.md#alembic.operations.Operations.execute "alembic.operations.Operations.execute")와 같습니다. 주의 사항과 한계를 포함한 전체 세부 사항은 그 함수의 문서를 참고하세요.

    이 함수를 사용하려면 먼저 [`configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")를 통해 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 사용할 수 있게 해야 합니다.

  **get_bind() → Connection**
    현재 ‘bind’를 반환합니다.

    “온라인” 모드에서 이는 데이터베이스로 SQL을 내보내는 데 현재 사용 중인 [`sqlalchemy.engine.Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")입니다.

    이 함수를 사용하려면 먼저 [`configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")를 통해 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 사용할 수 있게 해야 합니다.

  **get_context() → [MigrationContext](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")**
    현재 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 객체를 반환합니다.

    [`EnvironmentContext.configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")가 아직 호출되지 않았으면 예외가 발생합니다.

  **get_head_revision() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    ‘head’ 스크립트 리비전의 16진수 식별자를 반환합니다.

    스크립트 디렉터리에 여러 head가 있으면 이 메서드는 [`CommandError`](exceptions.md#alembic.util.exc.CommandError "alembic.util.exc.CommandError")를 발생시킵니다. [`EnvironmentContext.get_head_revisions()`](#alembic.runtime.environment.EnvironmentContext.get_head_revisions "alembic.runtime.environment.EnvironmentContext.get_head_revisions")를 사용하는 것이 좋습니다.

    이 함수는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있지 않아도 됩니다.

    더 보기

    [`EnvironmentContext.get_head_revisions()`](#alembic.runtime.environment.EnvironmentContext.get_head_revisions "alembic.runtime.environment.EnvironmentContext.get_head_revisions")

  **get_head_revisions() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    ‘heads’ 스크립트 리비전(들)의 16진수 식별자를 반환합니다.

    스크립트 디렉터리에 있는 모든 head의 버전 번호를 담은 튜플을 반환합니다.

    이 함수는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있지 않아도 됩니다.

  **get_revision_argument() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    ‘대상’ 리비전 인수를 가져옵니다.

    이는 보통 `upgrade`나 `downgrade` 명령에 전달된 인수입니다.

    `head`로 지정했다면 실제 버전 번호를 반환하고, `base`로 지정했다면 `None`을 반환합니다.

    이 함수는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있지 않아도 됩니다.

  **get_starting_revision_argument() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    리비전을 `start:end`로 전달했다면 ‘시작 리비전’ 인수를 반환합니다.

    이는 “오프라인” 모드에서만 의미가 있습니다. 사용할 수 있거나 설정된 값이 없으면 `None`을 반환합니다.

    이 함수는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있지 않아도 됩니다.

  **get_tag_argument() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    `--tag` 인수에 전달된 값이 있으면 반환합니다.

    `--tag` 인수는 Alembic이 직접 사용하지 않지만, 이를 사용하려는 사용자 지정 `env.py` 설정에서 사용할 수 있습니다. 특히 태그가 붙은 파일 이름을 생성하려는 오프라인 생성 스크립트에 사용합니다.

    이 함수는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있지 않아도 됩니다.

    더 보기

    [`EnvironmentContext.get_x_argument()`](#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument") - 명령줄을 통해 `env.py` 스크립트를 확장하는 더 새롭고 더 개방적인 시스템

  **get_x_argument(*as_dictionary: [Literal](../../python/library/typing.md#typing.Literal "(Python v3.15에서)")[False]*) → [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]**

  **get_x_argument(*as_dictionary: [Literal](../../python/library/typing.md#typing.Literal "(Python v3.15에서)")[True]*) → [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]**

  **get_x_argument(*as_dictionary: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]**
    `-x` 인수에 전달된 값(들)이 있으면 반환합니다.

    `-x` 인수는 사용자가 정의한 값이나 값들을 명령줄에서 전달한 다음, 여기서 사용자 지정 `env.py` 스크립트가 사용할 수 있게 하는 개방형 플래그입니다.

    반환값은 `argparse` 구조에서 직접 반환된 리스트입니다. `as_dictionary=True`를 전달하면 `x` 인수를 `key=value` 형식으로 파싱하여 딕셔너리로 만들어 반환합니다. 인수에 `=`가 없으면 값은 빈 문자열입니다.

    버전 1.13.1에서 변경: 인수가 `=` 기호 없이 전달되었을 때 `as_dictionary=True`를 지원합니다.

    예를 들어 명령줄에서 데이터베이스 URL을 전달하는 기능을 지원하려면 표준 `env.py` 스크립트를 다음과 같이 수정할 수 있습니다:

    ```python
    cmd_line_url = context.get_x_argument(
        as_dictionary=True).get('dbname')
    if cmd_line_url:
        engine = create_engine(cmd_line_url)
    else:
        engine = engine_from_config(
                config.get_section(config.config_ini_section),
                prefix='sqlalchemy.',
                poolclass=pool.NullPool)
    ```

    그런 다음 `alembic` 스크립트를 다음과 같이 실행하면 적용됩니다:

    ```python
    alembic -x dbname=postgresql://user:pass@host/dbname upgrade head
    ```

    이 함수는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있지 않아도 됩니다.

    더 보기

    [`EnvironmentContext.get_tag_argument()`](#alembic.runtime.environment.EnvironmentContext.get_tag_argument "alembic.runtime.environment.EnvironmentContext.get_tag_argument")

    [`Config.cmd_opts`](config.md#alembic.config.Config.cmd_opts "alembic.config.Config.cmd_opts")

  **is_offline_mode() → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    현재 마이그레이션 환경이 “오프라인 모드”로 실행 중이면 True를 반환합니다.

    전달된 `--sql` 플래그에 따라 `True`나 `False`입니다.

    이 함수는 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 설정되어 있지 않아도 됩니다.

  **is_transactional_ddl() → [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")**
    컨텍스트가 트랜잭션 DDL을 지원하는 백엔드를 예상하도록 설정되어 있으면 True를 반환합니다.

    기본값은 사용 중인 데이터베이스의 유형에 따라 정해지며, [`configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")의 `transactional_ddl` 인수로 재정의할 수 있습니다

    이 함수를 사용하려면 먼저 [`configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")를 통해 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 사용할 수 있게 해야 합니다.

  **run_migrations(*kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 명령줄 설정과 현재 데이터베이스 연결(있는 경우)에 있는(또는 없는) 버전 정보에 따라 마이그레이션을 실행합니다.

    이 함수는 선택적 `**kw` 인수를 받습니다. 전달하면 각 대상 리비전 파일 안의 `upgrade()`와 `downgrade()` 함수로 직접 보내집니다. `upgrade()`와 `downgrade()` 함수가 인수를 받도록 `script.py.mako` 파일을 수정하면 여기에 매개변수를 전달할 수 있으므로, 보통 사용 중인 특정 데이터베이스를 식별하는 정보인 컨텍스트 정보를 사용자 지정 `env.py` 스크립트에서 마이그레이션 함수로 전달할 수 있습니다.

    이 함수를 사용하려면 먼저 [`configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")를 통해 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 사용할 수 있게 해야 합니다.

  **script*: [ScriptDirectory](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")* *= None***
    `versions/` 디렉터리 안의 버전 파일에 대한 프로그래밍 방식 접근을 제공하는 [`ScriptDirectory`](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory") 인스턴스입니다.

  **static_output(*text: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    “오프라인” SQL 스트림으로 텍스트를 직접 내보냅니다.

    보통 –로 시작하는 주석을 내보내는 데 사용합니다. 이 문은 SQL 실행으로 취급되지 않으며, ;나 배치 구분자 등이 추가되지 않습니다.

## 마이그레이션 컨텍스트

[`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")는 마이그레이션 작업이 진행될 때 데이터베이스 백엔드에 대해 수행할 실제 작업을 처리합니다. [`on_version_apply`](#alembic.runtime.environment.EnvironmentContext.configure.params.on_version_apply "alembic.runtime.environment.EnvironmentContext.configure") 콜백 훅을 사용하는 경우를 제외하면 일반적으로 최종 사용자에게 노출되지 않습니다.

***class* alembic.runtime.migration.MigrationContext(*dialect: Dialect*, *connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any]*, *environment_context: [EnvironmentContext](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  마이그레이션 스크립트에서 사용할 수 있는 데이터베이스 상태를 나타냅니다.

  [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")는 Alembic 관점에서 실제 데이터베이스 연결의 프런트엔드이거나, 특정 데이터베이스 방언이 주어진 문자열 출력 스트림의 프런트엔드입니다.

  `env.py` 스크립트 안에서 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")는 `alembic.context`에서 사용할 수 있는 [`EnvironmentContext.get_context()`](#alembic.runtime.environment.EnvironmentContext.get_context "alembic.runtime.environment.EnvironmentContext.get_context") 메서드를 통해 사용할 수 있습니다:

  ```python
  # from within env.py script
  from alembic import context

  migration_context = context.get_context()
  ```

  데이터베이스의 현재 버전을 확인하려는 유틸리티 루틴처럼 `env.py` 스크립트 밖에서 사용할 때는 [`MigrationContext.configure()`](#alembic.runtime.migration.MigrationContext.configure "alembic.runtime.migration.MigrationContext.configure") 메서드로 새 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 객체를 만듭니다. 예를 들어 [`MigrationContext.get_current_revision()`](#alembic.runtime.migration.MigrationContext.get_current_revision "alembic.runtime.migration.MigrationContext.get_current_revision")을 사용하여 데이터베이스의 현재 리비전을 얻으려면 다음과 같이 합니다:

  ```python
  # in any application, outside of an env.py script
  from alembic.migration import MigrationContext
  from sqlalchemy import create_engine

  engine = create_engine("postgresql://mydatabase")
  conn = engine.connect()

  context = MigrationContext.configure(conn)
  current_rev = context.get_current_revision()
  ```

  위 컨텍스트는 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 인스턴스로 Alembic 마이그레이션 작업을 만드는 데도 사용할 수 있습니다:

  ```python
  # in any application, outside of the normal Alembic environment
  from alembic.operations import Operations

  op = Operations(context)
  op.alter_column("mytable", "somecolumn", nullable=True)
  ```

  **autocommit_block() → [Iterator](../../python/library/collections.abc.md#collections.abc.Iterator "(Python v3.15에서)")[[None](../../python/builtins/constants.md#None "(Python v3.15에서)")]**
    AUTOCOMMIT 격리 수준을 지원하는 데이터베이스를 위해 “autocommit” 블록에 들어갑니다.

    이 특별한 지시자는 어떤 종류의 트랜잭션 블록 밖에서 실행해야만 하는 특정 데이터베이스 DDL이나 시스템 작업을 지원하기 위한 것입니다. PostgreSQL 데이터베이스 플랫폼이 이러한 방식의 작업에서 가장 흔한 대상입니다. 데이터베이스가 전반적으로 트랜잭션 DDL을 지원하더라도 많은 DDL 작업을 트랜잭션 블록 밖에서 실행해야 하기 때문입니다.

    이 메서드는 마이그레이션 스크립트 안에서 컨텍스트 관리자로 사용합니다. [`Operations.get_context()`](../ops.md#alembic.operations.Operations.get_context "alembic.operations.Operations.get_context")를 호출하여 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 가져온 다음, `with:` 문을 사용하여 [`MigrationContext.autocommit_block()`](#alembic.runtime.migration.MigrationContext.autocommit_block "alembic.runtime.migration.MigrationContext.autocommit_block")을 호출합니다:

    ```python
    def upgrade():
        with op.get_context().autocommit_block():
            op.execute("ALTER TYPE mood ADD VALUE 'soso'")
    ```

    위에서는 데이터베이스 수준에서 트랜잭션 블록 밖에서 실행해야 하는 PostgreSQL “ALTER TYPE..ADD VALUE” 지시자를 내보냅니다. [`MigrationContext.autocommit_block()`](#alembic.runtime.migration.MigrationContext.autocommit_block "alembic.runtime.migration.MigrationContext.autocommit_block") 메서드는 데이터베이스 드라이버가 DBAPI 수준의 트랜잭션 블록 안에 있지 않도록, psycogp2 DBAPI에서는 `connection.autocommit` 설정에 해당하는 SQLAlchemy `AUTOCOMMIT` 격리 수준 설정을 사용합니다.

    경고

    필요에 따라 **블록 앞의 데이터베이스 트랜잭션은 무조건 커밋됩니다**. 즉, 작업보다 앞서 실행된 마이그레이션은 전체 마이그레이션 작업이 완료되기 전에 커밋됩니다.

    애플리케이션에 “autocommit” 블록이 있는 마이그레이션이 포함되어 있다면 [`EnvironmentContext.transaction_per_migration`](#alembic.runtime.environment.EnvironmentContext.params.transaction_per_migration "alembic.runtime.environment.EnvironmentContext")을 사용하는 것이 좋습니다. 그러면 마이그레이션 중 하나에 autocommit 블록이 있는지와 관계없이 호출 환경이 파일별로 짧은 마이그레이션을 예상하도록 조정됩니다.

  **begin_transaction(*_per_migration: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → _ProxyTransaction | [ContextManager](../../python/library/typing.md#typing.ContextManager "(Python v3.15에서)")[[None](../../python/builtins/constants.md#None "(Python v3.15에서)"), [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")]**
    마이그레이션 작업을 위한 논리적 트랜잭션을 시작합니다.

    이 메서드는 `env.py` 스크립트 안에서 일련의 마이그레이션에 대한 바깥쪽 “트랜잭션”이 시작되는 위치를 구분하는 데 사용합니다. 예를 들면 다음과 같습니다:

    ```python
    def run_migrations_online():
        connectable = create_engine(...)

        with connectable.connect() as connection:
            context.configure(
                connection=connection, target_metadata=target_metadata
            )

            with context.begin_transaction():
                context.run_migrations()
    ```

    위에서 [`MigrationContext.begin_transaction()`](#alembic.runtime.migration.MigrationContext.begin_transaction "alembic.runtime.migration.MigrationContext.begin_transaction")은 [`MigrationContext.run_migrations()`](#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations") 작업을 둘러싼 바깥쪽 논리적 트랜잭션이 일어나는 위치를 구분하는 데 사용됩니다.

    “논리적” 트랜잭션이란 작업이 실제 데이터베이스 트랜잭션에 해당할 수도 있고 아닐 수도 있다는 뜻입니다. 대상 데이터베이스가 트랜잭션 DDL을 지원하고(또는 [`EnvironmentContext.configure.transactional_ddl`](#alembic.runtime.environment.EnvironmentContext.configure.params.transactional_ddl "alembic.runtime.environment.EnvironmentContext.configure")이 true이고), [`EnvironmentContext.configure.transaction_per_migration`](#alembic.runtime.environment.EnvironmentContext.configure.params.transaction_per_migration "alembic.runtime.environment.EnvironmentContext.configure") 플래그가 설정되지 않았으며, 마이그레이션이 (“오프라인” `--sql` 모드가 아니라) 실제 데이터베이스 연결에 대한 것이라면 실제 트랜잭션이 시작됩니다. `--sql` 모드가 적용 중이면 대신 “BEGIN” 같은 문자열을 문자열 출력으로 내보내는 작업에 해당합니다.

    반환되는 객체는 위에 나온 것처럼 `with:` 문의 컨텍스트에서만 사용해야 하는 Python 컨텍스트 관리자입니다. 이 객체에는 그 밖에 보장되는 API 기능이 없습니다.

    더 보기

    [`MigrationContext.autocommit_block()`](#alembic.runtime.migration.MigrationContext.autocommit_block "alembic.runtime.migration.MigrationContext.autocommit_block")

  ***property* bind*: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")***
    현재 “bind”를 반환합니다.

    온라인 모드에서 이는 [`sqlalchemy.engine.Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")의 인스턴스이며, SQLAlchemy Core 문서에서 설명하는 모든 종류의 임시 실행과 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)"), [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")의 [`sqlalchemy.schema.Table.create()`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table.create "(SQLAlchemy v2.1에서)")와 [`sqlalchemy.schema.MetaData.create_all()`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData.create_all "(SQLAlchemy v2.1에서)") 메서드에 사용하기 적합합니다.

    “표준 출력” 모드가 활성화되면 이 bind는 결과를 반환할 수 없고 매우 제한된 명령에만 적합한 “모의” 연결 핸들러가 됩니다.

  ***property* config*: [Config](config.md#alembic.config.Config "alembic.config.Config") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")***
    현재 환경에서 사용하는 [`Config`](config.md#alembic.config.Config "alembic.config.Config")가 있으면 반환합니다.

  ***classmethod* configure(*connection: Connection | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *url: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | URL | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect: Dialect | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *environment_context: [EnvironmentContext](#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *dialect_opts: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *opts: Any | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [MigrationContext](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")**
    새 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 만듭니다.

    보통 [`EnvironmentContext.configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")가 호출하는 팩토리 메서드입니다.

    **매개변수:**
      - **connection** – “온라인” 모드에서 SQL 실행에 사용할 [`Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")입니다. 있으면 사용 중인 방언의 유형을 판단하는 데도 사용됩니다.
      - **url** – 문자열 데이터베이스 url 또는 [`sqlalchemy.engine.url.URL`](https://docs.sqlalchemy.org/en/21/core/engines/#sqlalchemy.engine.URL "(SQLAlchemy v2.1에서)") 객체입니다. `connection`을 전달하지 않으면 여기서 사용할 방언의 유형을 도출합니다.
      - **dialect_name** – “postgresql”, “mssql” 같은 방언의 문자열 이름입니다. `connection`과 `url`을 전달하지 않으면 여기서 사용할 방언의 유형을 도출합니다.
      - **opts** – 옵션의 딕셔너리입니다. [`EnvironmentContext.configure()`](#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure")가 받는 다른 옵션 대부분은 이 딕셔너리를 통해 전달됩니다.

  **execute(*sql: Executable | [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *execution_options: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), Any] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    SQL 구성 요소나 문자열 문을 실행합니다.

    내부 실행 방식을 사용합니다. 즉, “오프라인 모드”이면 SQL을 출력 버퍼에 쓰고, 그렇지 않으면 현재 SQLAlchemy 연결에서 SQL을 내보냅니다.

  **get_current_heads() → [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...]**
    대상 데이터베이스에 나타난 현재 ‘head 버전’의 튜플을 반환합니다.

    브랜치가 없는 마이그레이션 흐름에서 이는 단일 값이며, [`MigrationContext.get_current_revision()`](#alembic.runtime.migration.MigrationContext.get_current_revision "alembic.runtime.migration.MigrationContext.get_current_revision")의 값과 같습니다. 하지만 대상 데이터베이스에 병합되지 않은 여러 브랜치가 있으면, 반환되는 튜플에는 head마다 값이 하나씩 들어 있습니다.

    이 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 “오프라인” 모드, 즉 `as_sql=True`로 설정되었다면 `starting_rev` 매개변수를 길이가 1인 튜플로 반환합니다.

    버전 테이블이 없거나 리비전이 없으면 빈 튜플을 반환합니다.

  **get_current_revision() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 리비전을 반환합니다. 보통 데이터베이스의 `alembic_version` 테이블에 있는 리비전입니다.

    이 메서드는 대상 데이터베이스에 병합되지 않은 브랜치가 없는 마이그레이션 흐름에서만 사용하도록 만들어졌습니다. 여러 브랜치가 있으면 예외가 발생합니다. 브랜치 마이그레이션 지원과 호환되도록 앞으로는 이 메서드보다 [`MigrationContext.get_current_heads()`](#alembic.runtime.migration.MigrationContext.get_current_heads "alembic.runtime.migration.MigrationContext.get_current_heads")를 사용하는 것이 좋습니다.

    이 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")가 “오프라인” 모드, 즉 `as_sql=True`로 설정되었다면, 대신 `starting_rev` 매개변수가 있으면 이를 반환합니다.

  **run_migrations(*kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에 설정된 마이그레이션 스크립트가 있으면 실행합니다.

    [`alembic.command`](commands.md#module-alembic.command "alembic.command")의 명령은 최종적으로 [`MigrationContext`](#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에 `fn` 인수로 전달되는 함수를 설정합니다. 이 함수는 보통 마이그레이션 환경의 `env.py` 스크립트 안에서 [`MigrationContext.run_migrations()`](#alembic.runtime.migration.MigrationContext.run_migrations "alembic.runtime.migration.MigrationContext.run_migrations")를 호출할 때 수행될 “작업”을 나타냅니다. 이 “작업 함수”는 버전 콜러블과 다른 버전 정보의 이터러블을 제공하며, `upgrade`나 `downgrade` 명령의 경우 이는 호출할 버전 스크립트의 목록입니다. `current`나 `stamp` 명령처럼 데이터베이스에 대해 다른 작업을 실행하려는 명령은 아무것도 산출하지 않습니다.

    **매개변수:**
      ****kw** – 여기의 키워드 인수는 각 마이그레이션 콜러블, 즉 리비전 스크립트 안의 `upgrade()`나 `downgrade()` 메서드에 전달됩니다.

  **stamp(*script_directory: [ScriptDirectory](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")*, *revision: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    특정 리비전으로 버전 테이블에 스탬프를 찍습니다.

    이 메서드는 주어진 리비전을 적용할 수 있는 브랜치를 계산하고, 그 브랜치가 해당 리비전을 향해(위 또는 아래로) 마이그레이션된 것처럼 갱신합니다. 리비전을 포함하는 현재 브랜치가 없으면 새 브랜치 head로 추가합니다.
