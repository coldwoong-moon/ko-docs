<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/commands.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 명령

참고

이 절에서는 명령 호출 시스템과 관련된 **Alembic의 내부 API**를 설명합니다. 이 절은 Alembic의 기능을 확장하려는 개발자에게만 유용합니다. Alembic 명령 사용에 관한 문서는 [튜토리얼](../tutorial.md)을 참고하세요.

Alembic 명령은 모두 [명령](#alembic-command-toplevel) 패키지의 함수로 표현됩니다. 모두 같은 방식으로 사용하며, 첫 번째 인수로 [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체를 받습니다.

명령은 먼저 다음과 같이 [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체를 만들어 프로그래밍 방식으로 실행할 수 있습니다:

```python
from alembic.config import Config
from alembic import command
alembic_cfg = Config("/path/to/yourapp/alembic.ini")
command.upgrade(alembic_cfg, "head")
```

많은 경우, 어쩌면 대부분의 경우에 애플리케이션은 일련의 Alembic 명령이나 다른 기능을 호출하려고 합니다. 가능하다면 여러 명령을 단일 연결과 트랜잭션으로 묶는 것이 보통 좋습니다. 연결을 공유하기 위해 [`Config.attributes`](config.md#alembic.config.Config.attributes "alembic.config.Config.attributes") 딕셔너리를 사용하면 됩니다:

```python
with engine.begin() as connection:
    alembic_cfg.attributes['connection'] = connection
    command.upgrade(alembic_cfg, "head")
```

이 레시피를 사용하려면 `env.py`가 이 연결 인수를 사용해야 합니다. 자세한 내용은 [하나 이상의 프로그래밍 방식 마이그레이션 명령에서 연결 공유하기](../cookbook.md#connection-sharing)의 예를 참고하세요.

내장 명령 중 하나를 실행하는 대신 데이터베이스와 스크립트 디렉터리 정보를 직접 사용하는 작은 API 함수를 작성하려면, [`ScriptDirectory`](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")와 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 클래스를 직접 사용하세요.

**alembic.command.branches(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *verbose: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  현재 브랜치 지점을 표시합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **verbose** – 상세 모드로 출력합니다.

**alembic.command.check(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  autogenerate를 사용한 revision 명령에 대기 중인 업그레이드 작업이 있는지 확인합니다.

  **매개변수:**
    **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체입니다.

  버전 1.9.0에 추가.

**alembic.command.current(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *check_heads: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *verbose: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  데이터베이스의 현재 리비전을 표시합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **check_heads** –

      모든 head 리비전이 데이터베이스에 적용되었는지 확인합니다. 그렇지 않으면 [`DatabaseNotAtHead`](exceptions.md#alembic.util.exc.DatabaseNotAtHead "alembic.util.exc.DatabaseNotAtHead")가 발생합니다.

      버전 1.17.1에 추가.
    - **verbose** – 상세 모드로 출력합니다.

**alembic.command.downgrade(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *revision: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *tag: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  이전 버전으로 되돌립니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **revision** – 문자열 리비전 대상 또는 –sql 모드의 범위입니다. 첫 번째 리비전을 대상으로 하려면 `"base"`일 수 있습니다.
    - **sql** – True이면 `--sql` 모드를 사용합니다.
    - **tag** – 사용자 지정 `env.py` 스크립트가 [`EnvironmentContext.get_tag_argument()`](runtime.md#alembic.runtime.environment.EnvironmentContext.get_tag_argument "alembic.runtime.environment.EnvironmentContext.get_tag_argument") 메서드로 가로챌 수 있는 임의의 “태그”입니다.

**alembic.command.edit(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *rev: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  $EDITOR를 사용하여 리비전 스크립트를 편집합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **rev** – 대상 리비전입니다.

**alembic.command.ensure_version(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  alembic 버전 테이블이 아직 없으면 만듭니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **sql** –

      `--sql` 모드를 사용합니다.

      버전 1.7.6에 추가.

**alembic.command.heads(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *verbose: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *resolve_dependencies: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  스크립트 디렉터리에서 현재 사용 가능한 head를 표시합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **verbose** – 상세 모드로 출력합니다.
    - **resolve_dependencies** – 의존성 버전을 하위 리비전(down revision)으로 취급합니다.

**alembic.command.history(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *rev_range: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *verbose: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *indicate_current: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  변경 스크립트를 시간순으로 나열합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **rev_range** – 문자열 리비전 범위입니다.
    - **verbose** – 상세 모드로 출력합니다.
    - **indicate_current** – 현재 리비전을 표시합니다.

**alembic.command.init(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *directory: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *template: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'generic'*, *package: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  새 스크립트 디렉터리를 초기화합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체입니다.
    - **directory** – 대상 디렉터리의 문자열 경로입니다.
    - **template** – 사용할 마이그레이션 환경 템플릿의 문자열 이름입니다.
    - **package** – True이면 환경 위치와 versions/ 위치에 `__init__.py` 파일을 씁니다.

**alembic.command.list_templates(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  사용 가능한 템플릿을 나열합니다.

  **매개변수:**
    **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체입니다.

**alembic.command.merge(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *revisions: _RevIdType*, *message: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *branch_label: _RevIdType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *rev_id: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *splice: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [Script](script.md#alembic.script.Script "alembic.script.Script") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  두 리비전을 병합합니다. 새 마이그레이션 파일을 만듭니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다
    - **revisions** – 병합할 리비전입니다.
    - **message** – 리비전에 적용할 문자열 메시지입니다.
    - **branch_label** – 새 리비전에 적용할 문자열 레이블 이름입니다.
    - **rev_id** – 새로 생성하는 대신 사용할 고정된 리비전 식별자입니다.
    - **splice** –

      True이면 주어진 리비전이 head가 아니더라도 병합이 새 브랜치 지점을 만들 수 있게 합니다.

      버전 1.18.5에 추가.

  더 보기

  [브랜치 다루기](../branches.md#branches)

**alembic.command.revision(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *message: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *autogenerate: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *head: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'head'*, *splice: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *branch_label: _RevIdType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *version_path: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [os.PathLike](../../python/library/os.md#os.PathLike "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *rev_id: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *depends_on: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *process_revision_directives: ProcessRevisionDirectiveFn | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [Script](script.md#alembic.script.Script "alembic.script.Script") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") | [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[Script](script.md#alembic.script.Script "alembic.script.Script") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")]**
  새 리비전 파일을 만듭니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체입니다.
    - **message** – 리비전에 적용할 문자열 메시지입니다. `alembic revision`의 `-m` 옵션입니다.
    - **autogenerate** – 데이터베이스에서 스크립트를 자동 생성할지 여부입니다. `alembic revision`의 `--autogenerate` 옵션입니다.
    - **sql** – 스크립트를 SQL 문자열로 덤프할지 여부입니다. 지정하면 스크립트가 stdout으로 덤프됩니다. `alembic revision`의 `--sql` 옵션입니다.
    - **head** – 새 리비전을 만들 때 부모로 삼을 head 리비전입니다. `alembic revision`의 `--head` 옵션입니다.
    - **splice** – 새 리비전을 그 자체로 새 head로 만들지 여부입니다. 주어진 `head` 자체가 head가 아닐 때 필요합니다. `alembic revision`의 `--splice` 옵션입니다.
    - **branch_label** – 브랜치에 적용할 문자열 레이블입니다. `alembic revision`의 `--branch-label` 옵션입니다.
    - **version_path** – 설정에서 특정 버전 경로를 식별하는 문자열 기호입니다. `alembic revision`의 `--version-path` 옵션입니다.
    - **rev_id** – 생성하는 대신 사용할 리비전 식별자로, 선택 사항입니다. `alembic revision`의 `--rev-id` 옵션입니다.
    - **depends_on** – “의존” 식별자의 리스트로, 선택 사항입니다. `alembic revision`의 `--depends-on` 옵션입니다.
    - **process_revision_directives** – [`EnvironmentContext.configure.process_revision_directives`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.process_revision_directives "alembic.runtime.environment.EnvironmentContext.configure")에서 설명하는 콜러블과 같은 형식의 콜러블입니다. 리비전 과정이 생성한 구조에 적용되며, 여기서 구조를 프로그래밍 방식으로 변경할 수 있습니다. 다른 모든 매개변수와 달리 이 옵션은 [`command.revision()`](#alembic.command.revision "alembic.command.revision")을 프로그래밍 방식으로 사용할 때만 사용할 수 있습니다.

**alembic.command.show(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *rev: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  주어진 기호가 나타내는 리비전을 표시합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **rev** – 문자열 리비전 대상입니다. 데이터베이스에 현재 적용된 리비전을 표시하려면 `"current"`일 수 있습니다.

**alembic.command.stamp(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *revision: _RevIdType*, *sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *tag: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *purge: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  주어진 리비전으로 리비전 테이블에 ‘스탬프’를 찍으며, 마이그레이션은 실행하지 않습니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **revision** –

      대상 리비전 또는 리비전의 리스트입니다. 여러 브랜치 head에 스탬프를 찍으려면 리스트일 수 있습니다. 테이블에서 모든 리비전을 제거하려면 `"base"`, 가장 최근 리비전으로 스탬프를 찍으려면 `"heads"`일 수 있습니다.

      참고

      이 매개변수는 명령줄 인터페이스에서 “revisions”라고 합니다.
    - **sql** – `--sql` 모드를 사용합니다
    - **tag** – 사용자 지정 `env.py` 스크립트가 `EnvironmentContext.get_tag_argument` 메서드로 가로챌 수 있는 임의의 “태그”입니다.
    - **purge** – 스탬프를 찍기 전에 버전 테이블의 모든 항목을 삭제합니다.

**alembic.command.upgrade(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*, *revision: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *sql: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *tag: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  이후 버전으로 업그레이드합니다.

  **매개변수:**
    - **config** – [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스입니다.
    - **revision** – 문자열 리비전 대상 또는 –sql 모드의 범위입니다. 가장 최근 리비전을 대상으로 하려면 `"heads"`일 수 있습니다.
    - **sql** – True이면 `--sql` 모드를 사용합니다.
    - **tag** – 사용자 지정 `env.py` 스크립트가 [`EnvironmentContext.get_tag_argument()`](runtime.md#alembic.runtime.environment.EnvironmentContext.get_tag_argument "alembic.runtime.environment.EnvironmentContext.get_tag_argument") 메서드로 가로챌 수 있는 임의의 “태그”입니다.
