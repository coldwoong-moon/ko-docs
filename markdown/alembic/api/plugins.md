<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/plugins.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 플러그인

버전 1.18.0에 추가.

Alembic은 서드파티 확장이 Alembic의 기능과 통합될 수 있도록 플러그인 시스템을 제공합니다. 플러그인은 사용자 지정 작업, 작업 구현, autogenerate 비교 함수와 그 밖의 확장 지점을 등록하여 Alembic에 새 기능을 추가할 수 있습니다.

플러그인 시스템은 이러한 확장을 구성하고 배포하는 체계적인 방법을 제공하며, Python 엔트리 포인트를 사용하여 자동으로 발견되게 합니다.

## 개요

[`Plugin`](#alembic.runtime.plugins.Plugin "alembic.runtime.plugins.Plugin") 클래스는 플러그인을 만드는 기반을 제공합니다. 플러그인의 `setup()` 함수는 다양한 유형의 등록을 수행할 수 있습니다.

- **사용자 지정 작업** - [`Operations.register_operation()`](../ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation")을 사용하여 새 작업 지시자를 등록합니다(예: `op.create_view()`).
- **작업 구현** - [`Operations.implementation_for()`](../ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for")를 사용하여 데이터베이스별 구현을 제공합니다.
- **Autogenerate 비교기** - 자동 생성 중에 스키마 차이를 감지하는 비교 함수를 추가합니다.
- **기타 확장** - 그 밖의 전역 핸들러나 사용자 지정을 등록합니다.

하나의 플러그인이 이 모든 범주에 걸쳐 핸들러를 등록할 수 있습니다. 예를 들어 사용자 지정 데이터베이스 객체를 위한 플러그인은 그 객체를 생성/삭제하는 작업과 객체의 변경을 감지하는 autogenerate 로직을 모두 등록할 수 있습니다.

더 보기

[교체 가능한 객체](../cookbook.md#replaceable-objects) - 플러그인으로 패키징하기에 적합한 사용자 지정 작업과 구현을 보여 주는 쿡북 레시피

## 플러그인 설치와 사용

서드파티 플러그인은 보통 pip나 다른 패키지 관리자로 설치할 수 있는 Python 패키지로 배포됩니다:

```python
pip install mycompany-alembic-plugin
```

설치되면 Python의 엔트리 포인트 시스템을 사용하는 플러그인은 시작 시 Alembic이 자동으로 발견하여 로드하며, 등록을 수행하기 위해 플러그인의 `setup()` 함수를 호출합니다.

### Autogenerate 플러그인 활성화하기

[`Plugin.add_autogenerate_comparator()`](#alembic.runtime.plugins.Plugin.add_autogenerate_comparator "alembic.runtime.plugins.Plugin.add_autogenerate_comparator") 훅을 통해 autogenerate 비교 함수를 제공하는 플러그인의 경우, 플러그인이 등록한 특정 autogenerate 기능을 [`EnvironmentContext.configure.autogenerate_plugins`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") 매개변수로 활성화해야 합니다. 이 매개변수는 기본적으로 Alembic의 내장 플러그인만 사용하도록 지정합니다. autogenerate 비교 함수를 전역으로 등록하는 오래된 플러그인에는 이 단계가 적용되지 않습니다.

환경별로 autogenerate 비교 플러그인을 활성화하는 방법의 배경 설명은 [env.py에서 Autogenerate 플러그인 활성화하기](#plugins-autogenerate) 절을 참고하세요.

### 엔트리 포인트 없이 플러그인 사용하기(로컬 플러그인 코드 등)

플러그인을 사용하기 위해 꼭 엔트리 포인트로 게시할 필요는 없습니다. `env.py` 파일에서 [`Plugin.setup_plugin_from_module()`](#alembic.runtime.plugins.Plugin.setup_plugin_from_module "alembic.runtime.plugins.Plugin.setup_plugin_from_module")을 호출하여 플러그인을 수동으로 등록할 수 있습니다:

```python
from alembic.runtime.plugins import Plugin
import myproject.alembic_plugin

# Register the plugin manually
Plugin.setup_plugin_from_module(
    myproject.alembic_plugin,
    "myproject.custom_operations"
)
```

이 방법은 배포할 의도가 없는 프로젝트 전용 플러그인이나 개발 중 플러그인을 테스트할 때 유용합니다.

## env.py에서 Autogenerate 플러그인 활성화하기

플러그인이 [`Plugin.add_autogenerate_comparator()`](#alembic.runtime.plugins.Plugin.add_autogenerate_comparator "alembic.runtime.plugins.Plugin.add_autogenerate_comparator") 훅을 통해 등록되는 autogenerate 기능을 제공한다면, 보통 `env.py` 파일 안에서 사용하는 [`EnvironmentContext.configure()`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure") 호출의 [`EnvironmentContext.configure.autogenerate_plugins`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") 매개변수로 선택적으로 활성화하거나 비활성화할 수 있습니다. 이 매개변수는 각각 특정 플러그인의 이름이나 일치하는 와일드카드를 지정하는 문자열의 리스트로 전달합니다. 기본값은 `["alembic.autogenerate.*"]`이며, Alembic의 기본 내부 플러그인 집합을 사용하라는 뜻입니다. 소수의 플러그인은 명시적으로 선택해야 하며 와일드카드와 일치하지 않습니다. [선택적 플러그인](#plugins-opt-in)을 참고하세요.

[`EnvironmentContext.configure.autogenerate_plugins`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") 매개변수는 다음과 같은 문자열 패턴의 리스트를 받습니다.

- 단순한 이름은 플러그인 이름과 정확히 일치합니다. `"alembic.autogenerate.tables"`
- 와일드카드는 여러 플러그인과 일치합니다. `"alembic.autogenerate.*"`는 모든 내장 플러그인과 일치합니다.
- 부정 패턴은 플러그인을 제외합니다. `"~alembic.autogenerate.comments"`는 comments 플러그인을 제외합니다.

예를 들어 comments를 제외한 모든 내장 플러그인과 사용자 지정 플러그인을 사용하려면 다음과 같이 합니다:

```python
context.configure(
    # ...
    autogenerate_plugins=[
        "alembic.autogenerate.*",
        "~alembic.autogenerate.comments",
        "mycompany.custom_types",
    ]
)
```

`*`를 사용하는 와일드카드 구문은 이름에서 (마침표 문자로 구분된) 해당 구간의 토큰이 모든 이름과 일치한다는 뜻입니다. Alembic의 `alembic.autogenerate.*` 네임스페이스에서 호출되는 내장 이름은 다음과 같습니다.

- `alembic.autogenerate.schemas` - 스키마 생성과 삭제
- `alembic.autogenerate.tables` - 테이블 생성, 삭제, 수정. 이 플러그인은 테이블을 순회하기 위해 `schemas` 플러그인에 의존합니다.
- `alembic.autogenerate.types` - 열 타입 변경. 이 플러그인은 열을 순회하기 위해 `tables` 플러그인에 의존합니다.
- `alembic.autogenerate.constraints` - 제약 조건 생성과 삭제. 이 플러그인은 열을 순회하기 위해 `tables` 플러그인에 의존합니다.
- `alembic.autogenerate.defaults` - 서버 기본값 변경. 이 플러그인은 열을 순회하기 위해 `tables` 플러그인에 의존합니다.
- `alembic.autogenerate.comments` - 테이블과 열 주석 변경. 이 플러그인은 열을 순회하기 위해 `tables` 플러그인에 의존합니다.

이 이름들을 개별적으로 지정할 수도 있지만, Alembic이 발전하면서 변경될 수 있습니다. 와일드카드 패턴을 사용하는 것이 좋습니다.

## 선택적 플러그인

Alembic에 포함되어 있지만 기본 집합에는 들어가지 않는 플러그인은 `alembic.autogenerate.` 네임스페이스 밖의 `alembic.ext.` 안에 이름이 지정되며, 같은 이름의 `alembic/ext/` 패키지 안에 구현되어 있습니다. `"alembic.autogenerate.*"` 와일드카드와 일치하지 않으므로, 이러한 플러그인은 [`EnvironmentContext.configure.autogenerate_plugins`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") 리스트에 이름을 명시한 경우에만 활성화됩니다.

Alembic에는 이러한 플러그인이 하나 있습니다.

- `alembic.ext.checkconstraint_byname` - 이름이 있는 CHECK 제약 조건의 생성과 삭제. 이 플러그인은 열을 순회하기 위해 `tables` 플러그인에 의존합니다. 상당한 한계가 있으므로 활성화하기 전에 [CHECK 제약 조건 감지하기](../autogenerate.md#autogenerate-check-constraints)에서 배경 설명을 확인하세요.

  버전 1.19.2에서 변경: 이 플러그인의 이름을 `alembic.autogenerate.checkconstraint_byname`에서 `alembic.ext.checkconstraint_byname`으로 변경하고, 기본적으로 비활성화되도록 변경했습니다.

활성화하려면 와일드카드와 함께 이름을 지정합니다:

```python
context.configure(
    # ...
    autogenerate_plugins=[
        "alembic.autogenerate.*",
        "alembic.ext.checkconstraint_byname",
    ]
)
```

이름이 바뀐 플러그인은 이전 이름으로도 계속 지정할 수 있으므로, 이전 릴리스에 맞춰 작성한 `env.py`는 수정하지 않아도 계속 동작합니다. 이는 `"~"` 제외에도 적용됩니다. 선택적 플러그인에 대한 제외는 허용되지만, 이름을 지정하지 않으면 이미 비활성 상태이므로 불필요합니다.

내장 플러그인을 완전히 생략하면, 그 기능을 대체하는 다른 플러그인을 제공하지 않는 한(가능합니다!) 자동 생성이 진행되지 않습니다. 또한 위에서 언급했듯이 열을 대상으로 하는 플러그인은 순회되는 열을 받기 위해 테이블과 스키마를 대상으로 하는 플러그인에 의존합니다.

[`EnvironmentContext.configure.autogenerate_plugins`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") 매개변수는 autogenerate 작업에 참여할 플러그인만 제어합니다. [`Operations.register_operation()`](../ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation")으로 등록한 사용자 지정 작업 같은 다른 플러그인 기능은 이 설정과 관계없이 사용할 수 있습니다.

## 플러그인 작성하기

### 플러그인 모듈 만들기

플러그인 모듈은 [`Plugin`](#alembic.runtime.plugins.Plugin "alembic.runtime.plugins.Plugin") 인스턴스를 받는 `setup()` 함수를 정의해야 합니다. 이 함수는 엔트리 포인트를 통해 자동으로, 또는 [`Plugin.setup_plugin_from_module()`](#alembic.runtime.plugins.Plugin.setup_plugin_from_module "alembic.runtime.plugins.Plugin.setup_plugin_from_module")을 통해 수동으로 플러그인이 로드될 때 호출됩니다:

```python
from alembic import op
from alembic.operations import Operations
from alembic.runtime.plugins import Plugin
from alembic.util import DispatchPriority

def setup(plugin: Plugin) -> None:
    """Setup function called by Alembic when loading the plugin."""

    # Register custom operations
    Operations.register_operation("create_view")(CreateViewOp)
    Operations.implementation_for(CreateViewOp)(create_view_impl)

    # Register autogenerate comparison functions
    plugin.add_autogenerate_comparator(
        _compare_views,
        "view",
        qualifier="default",
        priority=DispatchPriority.MEDIUM,
    )
```

`setup()` 함수는 모든 플러그인 등록의 진입점 역할을 합니다. 다양한 Alembic API를 호출하여 기능을 확장할 수 있습니다.

### 플러그인 게시하기

pip로 플러그인을 설치할 수 있게 하려면 `pyproject.toml`에 엔트리 포인트가 있는 패키지를 만드세요:

```python
[project.entry-points."alembic.plugins"]
mycompany.plugin_name = "mycompany.alembic_plugin"
```

여기서 `mycompany.alembic_plugin`은 `setup()` 함수가 들어 있는 모듈입니다.

패키지가 설치되면 Alembic은 엔트리 포인트 시스템을 통해 플러그인을 자동으로 발견하고 로드합니다. 플러그인이 autogenerate 기능을 제공한다면, 사용자는 `env.py`의 `autogenerate_plugins` 리스트에 이름 `mycompany.plugin_name`을 추가하여 활성화할 수 있습니다.

### 사용자 지정 작업 등록하기

플러그인은 마이그레이션 스크립트에서 `op.custom_operation()`으로 사용할 수 있는 새 작업 지시자를 등록할 수 있습니다. 이는 [`Operations.register_operation()`](../ops.md#alembic.operations.Operations.register_operation "alembic.operations.Operations.register_operation")과 [`Operations.implementation_for()`](../ops.md#alembic.operations.Operations.implementation_for "alembic.operations.Operations.implementation_for")를 사용하여 수행합니다.

[교체 가능한 객체](../cookbook.md#replaceable-objects) 레시피의 예는 다음과 같습니다:

```python
from alembic.operations import Operations, MigrateOperation

class CreateViewOp(MigrateOperation):
    def __init__(self, view_name, select_stmt):
        self.view_name = view_name
        self.select_stmt = select_stmt

@Operations.register_operation("create_view")
class CreateViewOp(CreateViewOp):
    pass

@Operations.implementation_for(CreateViewOp)
def create_view(operations, operation):
    operations.execute(
        f"CREATE VIEW {operation.view_name} AS {operation.select_stmt}"
    )
```

이러한 등록은 플러그인의 `setup()` 함수에서 수행하여 사용자 지정 작업을 전역에서 사용할 수 있게 할 수 있습니다.

더 보기

[교체 가능한 객체](../cookbook.md#replaceable-objects) - 사용자 지정 작업을 등록하는 완전한 예

[작업 플러그인](operations.md#operation-plugins) - 작업 플러그인 시스템에 관한 문서

### 플러그인 수준에서 Autogenerate 비교기 등록하기

플러그인은 autogenerate 과정에 참여하여 데이터베이스 스키마와 SQLAlchemy 메타데이터의 차이를 감지하는 비교 함수를 등록할 수 있습니다. 이러한 함수는 [비교 함수를 전역으로 등록하기](autogenerate.md#autogenerate-global-comparison-function)에 문서화된 대로 무조건 적용되도록 전역으로 등록할 수 있습니다. 1.18.0 이전의 Alembic 버전에서는 이것이 사용할 수 있는 유일한 등록 시스템입니다. 하지만 Alembic 1.18.0 이상을 대상으로 한다면 [`Plugin`](#alembic.runtime.plugins.Plugin "alembic.runtime.plugins.Plugin") 방식이 이 등록 훅의 더 세밀하게 설정할 수 있는 버전을 제공합니다.

플러그인 수준 비교 함수는 [`Plugin.add_autogenerate_comparator()`](#alembic.runtime.plugins.Plugin.add_autogenerate_comparator "alembic.runtime.plugins.Plugin.add_autogenerate_comparator")를 사용하여 등록합니다. 각 비교 함수는 부모 핸들러가 호출하는 이름 있는 “대상”의 일부로 자신을 설정합니다. 예를 들어 핸들러가 `"column"` 대상의 일부로 자신을 설정하면, `alembic.autogenerate.tables` 플러그인이 SQLAlchemy `Table` 객체를 순회하면서 이름이 같은 열 쌍에 대해 비교 작업을 호출할 때 호출됩니다.

완전한 비교 함수의 예는 [비교 함수를 전역으로 등록하기](autogenerate.md#autogenerate-global-comparison-function)의 예를 참고하세요.

현재의 비교 수준은 전역 비교 함수와 플러그인 수준 비교 함수에서 같으며, 다음을 포함합니다.

- `"autogenerate"` - 이 대상은 autogenerate 체인의 맨 위에서 호출됩니다. 이 훅에는 [`AutogenContext`](autogenerate.md#alembic.autogenerate.api.AutogenContext "alembic.autogenerate.api.AutogenContext")와 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 컬렉션이 전달됩니다. `autogenerate` 대상을 구독하는 함수는 다음과 같은 형태여야 합니다:

  ```python
  from alembic.autogenerate.api import AutogenContext
  from alembic.operations.ops import UpgradeOps
  from alembic.runtime.plugins import Plugin
  from alembic.util import PriorityDispatchResult

  def autogen_toplevel(
      autogen_context: AutogenContext, upgrade_ops: UpgradeOps
  ) -> PriorityDispatchResult:
      #  ...

  def setup(plugin: Plugin) -> None:
      plugin.add_autogenerate_comparator(autogen_toplevel, "autogenerate")
  ```

  함수는 [`PriorityDispatchResult.CONTINUE`](#alembic.util.langhelpers.PriorityDispatchResult.CONTINUE "alembic.util.langhelpers.PriorityDispatchResult.CONTINUE")를 반환하거나, 이후의 비교가 진행되지 않도록 중단하려면 [`PriorityDispatchResult.STOP`](#alembic.util.langhelpers.PriorityDispatchResult.STOP "alembic.util.langhelpers.PriorityDispatchResult.STOP")을 반환해야 합니다. 감지된 변경에는 주어진 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 컬렉션을 제자리에서 변경하는 방식으로 대응해야 합니다([`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 버전은 나중에 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")를 뒤집어 만듭니다).

  Alembic의 내장 autogenerate 플러그인과 완전히 독립적으로 실행되거나 이를 완전히 대체하려는 autogenerate 비교 함수는 `"autogenerate"` 수준에 등록합니다. 아래에 나오는 나머지 수준은 모두 Alembic 자체의 autogenerate 플러그인 안에서 호출되며, `alembic.autogenerate.*`가 활성화되어 있지 않으면 실행되지 않습니다.

  버전 1.18.0에 추가: `"autogenerate"` 비교 범위가 도입되어 최상위 비교 범위인 `"schema"`를 대체했습니다.
- `"schema"` - 이 대상은 비교되는 개별 “스키마”마다 호출되며, 훅에는 [`AutogenContext`](autogenerate.md#alembic.autogenerate.api.AutogenContext "alembic.autogenerate.api.AutogenContext"), [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 컬렉션, 그리고 스키마 이름의 집합이 전달됩니다. “기본” 스키마는 `None` 값으로 나타냅니다. `"schema"` 대상을 구독하는 함수는 다음과 같은 형태여야 합니다:

  ```python
  from alembic.autogenerate.api import AutogenContext
  from alembic.operations.ops import UpgradeOps
  from alembic.runtime.plugins import Plugin
  from alembic.util import PriorityDispatchResult

  def autogen_for_tables(
      autogen_context: AutogenContext,
      upgrade_ops: UpgradeOps,
      schemas: set[str | None],
  ) -> PriorityDispatchResult:
      # ...

  def setup(plugin: Plugin) -> None:
      plugin.add_autogenerate_comparator(
          autogen_for_tables,
          "schema",
          "tables",
      )
  ```

  함수는 보통 [`PriorityDispatchResult.CONTINUE`](#alembic.util.langhelpers.PriorityDispatchResult.CONTINUE "alembic.util.langhelpers.PriorityDispatchResult.CONTINUE")를 반환해야 하며, 감지된 변경에는 주어진 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps") 컬렉션을 제자리에서 변경하는 방식으로 대응해야 합니다([`DowngradeOps`](operations.md#alembic.operations.ops.DowngradeOps "alembic.operations.ops.DowngradeOps") 버전은 나중에 [`UpgradeOps`](operations.md#alembic.operations.ops.UpgradeOps "alembic.operations.ops.UpgradeOps")를 뒤집어 만듭니다).

  위의 등록 예에는 선택 사항인 `"tables"` “비교 요소”가 포함되어 있습니다. 이는 비교 함수가 Alembic 자체의 `alembic.autogenerate.tables` 플러그인이 사용하는 “tables”라는 체인의 일부임을 나타냅니다. 사용자 지정 비교 함수가 [`PriorityDispatchResult.STOP`](#alembic.util.langhelpers.PriorityDispatchResult.STOP "alembic.util.langhelpers.PriorityDispatchResult.STOP") 값을 반환하면 `"tables"` 체인의 이후 비교 함수는 호출되지 않습니다. 마찬가지로 `"tables"` 체인의 다른 플러그인이 [`PriorityDispatchResult.STOP`](#alembic.util.langhelpers.PriorityDispatchResult.STOP "alembic.util.langhelpers.PriorityDispatchResult.STOP")을 반환하면 사용자의 플러그인은 호출되지 않습니다. 같은 “비교 요소”의 다른 플러그인과 관련하여 [`PriorityDispatchResult.STOP`](#alembic.util.langhelpers.PriorityDispatchResult.STOP "alembic.util.langhelpers.PriorityDispatchResult.STOP")을 활용할 때는, 등록할 때 [`DispatchPriority.FIRST`](#alembic.util.langhelpers.DispatchPriority.FIRST "alembic.util.langhelpers.DispatchPriority.FIRST")나 [`DispatchPriority.LAST`](#alembic.util.langhelpers.DispatchPriority.LAST "alembic.util.langhelpers.DispatchPriority.LAST")를 사용하여 비교기 체인에서 함수의 위치를 정하면 도움이 될 수 있습니다.
- `"table"` - 이 대상은 데이터베이스에서 자동 로드된 버전과 로컬 메타데이터 버전 사이에서 비교되는 `Table`마다 호출됩니다. 이 훅에는 [`AutogenContext`](autogenerate.md#alembic.autogenerate.api.AutogenContext "alembic.autogenerate.api.AutogenContext"), [`ModifyTableOps`](operations.md#alembic.operations.ops.ModifyTableOps "alembic.operations.ops.ModifyTableOps") 컬렉션, 스키마 이름, 테이블 이름, 데이터베이스에서 리플렉션된 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")(있는 경우) 또는 `None`, 그리고 로컬 [`MetaData`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.MetaData "(SQLAlchemy v2.1에서)")에 있는 [`Table`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Table "(SQLAlchemy v2.1에서)")이 전달됩니다. 모든 훅이 실행된 뒤 [`ModifyTableOps`](operations.md#alembic.operations.ops.ModifyTableOps "alembic.operations.ops.ModifyTableOps") 컬렉션에 변경이 있으면 마이그레이션 스크립트에 포함됩니다:

  ```python
  from sqlalchemy import quoted_name
  from sqlalchemy import Table

  from alembic.autogenerate.api import AutogenContext
  from alembic.operations.ops import ModifyTableOps
  from alembic.runtime.plugins import Plugin
  from alembic.util import PriorityDispatchResult

  def compare_tables(
      autogen_context: AutogenContext,
      modify_table_ops: ModifyTableOps,
      schema: str | None,
      tname: quoted_name | str,
      conn_table: Table | None,
      metadata_table: Table | None,
  ) -> PriorityDispatchResult:
      # ...

  def setup(plugin: Plugin) -> None:
      plugin.add_autogenerate_comparator(compare_tables, "table")
  ```

  이 훅은 주석이나 데이터베이스별 저장소 설정 같은 테이블의 요소를 비교하는 데 사용할 수 있습니다. 새 변경 작업을 추가하려면 주어진 [`ModifyTableOps`](operations.md#alembic.operations.ops.ModifyTableOps "alembic.operations.ops.ModifyTableOps") 객체를 제자리에서 변경해야 합니다.
- `"column"` - 이 대상은 데이터베이스에서 자동 로드된 버전과 로컬 메타데이터 버전 사이에서 비교되는 `Column`마다 호출됩니다. 이 훅에는 [`AutogenContext`](autogenerate.md#alembic.autogenerate.api.AutogenContext "alembic.autogenerate.api.AutogenContext"), [`AlterColumnOp`](operations.md#alembic.operations.ops.AlterColumnOp "alembic.operations.ops.AlterColumnOp") 객체, 스키마 이름, 테이블 이름, 열 이름, 데이터베이스에서 리플렉션된 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)"), 그리고 로컬 테이블에 있는 [`Column`](https://docs.sqlalchemy.org/en/21/core/metadata/#sqlalchemy.schema.Column "(SQLAlchemy v2.1에서)")이 전달됩니다. 모든 훅이 실행된 뒤 [`AlterColumnOp`](operations.md#alembic.operations.ops.AlterColumnOp "alembic.operations.ops.AlterColumnOp")에 변경이 있으면 마이그레이션 스크립트에 포함됩니다. `modify_` 어트리뷰트 중 하나라도 기본값이 아닌 값으로 설정되어 있거나, `.kw` 컬렉션에 `"modify_"` 접두사가 붙은 키가 있으면 “변경”이 있는 것으로 간주합니다:

  ```python
  from typing import Any
  from sqlalchemy import quoted_name
  from sqlalchemy import Table

  from alembic.autogenerate.api import AutogenContext
  from alembic.operations.ops import AlterColumnOp
  from alembic.runtime.plugins import Plugin
  from alembic.util import PriorityDispatchResult

  def compare_columns(
      autogen_context: AutogenContext,
      alter_column_op: AlterColumnOp,
      schema: str | None,
      tname: quoted_name | str,
      cname: quoted_name | str,
      conn_col: Column[Any],
      metadata_col: Column[Any],
  ) -> PriorityDispatchResult:
    # ...

  def setup(plugin: Plugin) -> None:
      plugin.add_autogenerate_comparator(compare_columns, "column")
  ```

  `"column"` 대상 안에 이미 존재하는 비교 체인에는 `"comment"`, `"server_default"`, `"types"`가 있습니다. 여기의 비교 함수는 새 변경 작업을 추가하기 위해 주어진 [`AlterColumnOp`](operations.md#alembic.operations.ops.AlterColumnOp "alembic.operations.ops.AlterColumnOp") 객체를 제자리에서 변경해야 합니다.

더 보기

[자동 생성](autogenerate.md#alembic-autogenerate-toplevel) - autogenerate 시스템에 관한 자세한 문서

[비교 함수를 전역으로 등록하기](autogenerate.md#autogenerate-global-comparison-function) - 더 오래된 “전역” 디스패치 관점에서 autogenerate 비교 함수를 설명하는, 이 절의 자매 절입니다. 비교 함수의 완전한 예도 포함되어 있습니다.

[리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision) - autogenerate 동작 사용자 지정하기

## 플러그인 API 레퍼런스

***class* alembic.runtime.plugins.Plugin(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*)**
  플러그인으로 가져오는 일련의 함수를 설명합니다.

  처음에는 이식 가능한 autogenerate 비교 함수 목록을 제공하기 위한 것이지만, 플러그인의 설정에서는 다른 종류의 전역 등록도 실행할 수 있습니다.

  버전 1.18.0에 추가.

  **add_autogenerate_comparator(*fn: Callable[..., [PriorityDispatchResult](#alembic.util.langhelpers.PriorityDispatchResult "alembic.util.langhelpers.PriorityDispatchResult")]*, *compare_target: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *compare_element: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *, *qualifier: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'default'*, *priority: [DispatchPriority](#alembic.util.langhelpers.DispatchPriority "alembic.util.langhelpers.DispatchPriority") = DispatchPriority.MEDIUM*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    autogenerate 비교 함수를 등록합니다.

    이 메서드를 사용하는 방법의 자세한 예는 [플러그인 수준에서 Autogenerate 비교기 등록하기](#plugins-registering-autogenerate) 절을 참고하세요.

    **매개변수:**
      - **fn** – 등록할 비교 함수입니다. 함수는 수행되는 비교의 유형에 맞는 인수를 받으며 [`PriorityDispatchResult`](#alembic.util.langhelpers.PriorityDispatchResult "alembic.util.langhelpers.PriorityDispatchResult") 값을 반환해야 합니다.
      - **compare_target** – 수행할 비교의 유형입니다(예: `"table"`, `"column"`, `"type"`).
      - **compare_element** – 대상 유형 안에서 비교할 선택적 하위 요소입니다.
      - **qualifier** – 데이터베이스 방언 한정자입니다. 모든 방언에는 `"default"`를 사용하고, 방언별 핸들러를 등록하려면 `"postgresql"` 같은 방언 이름을 지정하세요. 기본값은 `"default"`입니다.
      - **priority** – 이 비교 함수의 실행 우선순위입니다. 함수는 [`DispatchPriority.FIRST`](#alembic.util.langhelpers.DispatchPriority.FIRST "alembic.util.langhelpers.DispatchPriority.FIRST")부터 [`DispatchPriority.LAST`](#alembic.util.langhelpers.DispatchPriority.LAST "alembic.util.langhelpers.DispatchPriority.LAST")까지 우선순위 순서로 실행됩니다. 기본값은 [`DispatchPriority.MEDIUM`](#alembic.util.langhelpers.DispatchPriority.MEDIUM "alembic.util.langhelpers.DispatchPriority.MEDIUM")입니다.

  ***classmethod* populate_autogenerate_priority_dispatch(*comparators: PriorityDispatcher*, *include_plugins: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재의 모든 autogenerate 비교 함수를 주어진 PriorityDispatcher에 채웁니다.

  **remove() → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    이 플러그인을 제거합니다

  ***classmethod* setup_plugin_from_module(*module: [ModuleType](../../python/library/types.md#types.ModuleType "(Python v3.15에서)")*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    모듈 객체 자체를 전달하여 식별한 플러그인 모듈의 `setup()` 함수를 호출합니다.

    E.g.:

    ```python
    from alembic.runtime.plugins import Plugin
    import myproject.alembic_plugin

    # Register the plugin manually
    Plugin.setup_plugin_from_module(
        myproject.alembic_plugin,
        "myproject.custom_operations"
    )
    ```

    주어진 이름으로 새 [`Plugin`](#alembic.runtime.plugins.Plugin "alembic.runtime.plugins.Plugin") 객체를 생성하며, 이 객체는 전역 플러그인 목록에 자신을 등록합니다. 그런 다음 그 [`Plugin`](#alembic.runtime.plugins.Plugin "alembic.runtime.plugins.Plugin") 객체를 전달하여 모듈의 `setup()` 함수를 호출합니다.

    `alembic.plugins` 엔트리 포인트로 게시된 모든 플러그인 모듈에 대해서는 임포트 시점에 바로 이 과정이 자동으로 호출됩니다.

***class* alembic.util.langhelpers.PriorityDispatchResult(values*)**
  `PriorityDispatcher` 안에서 함수를 실행한 뒤의 동작을 나타냅니다

  버전 1.18.0에 추가.

  **CONTINUE *= 1***
    더 많은 함수를 계속 실행합니다.

    PriorityDispatchResult.STOP이 아닌 모든 반환값은 이것과 같습니다.

  **STOP *= 2***
    하위 그룹 안의 추가 함수 실행을 중단합니다

***class* alembic.util.langhelpers.DispatchPriority(values*)**
  `PriorityDispatcher` 안의 함수를 세 하위 컬렉션 중 어디에 둘지 나타냅니다.

  버전 1.18.0에 추가.

  **FIRST *= 50***
    첫 번째 함수 묶음에서 함수를 실행합니다(가장 높은 우선순위)

  **LAST *= 10***
    마지막 함수 묶음에서 함수를 실행합니다

  **MEDIUM *= 25***
    보통 우선순위로 함수를 실행합니다(기본값)

더 보기

[`EnvironmentContext.configure.autogenerate_plugins`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure.params.autogenerate_plugins "alembic.runtime.environment.EnvironmentContext.configure") - autogenerate 플러그인을 활성화하는 설정 매개변수

[작업 플러그인](operations.md#operation-plugins) - 사용자 지정 작업에 관한 문서

[교체 가능한 객체](../cookbook.md#replaceable-objects) - 플러그인에 적합한 사용자 지정 작업의 예

[리비전 생성 사용자 지정하기](autogenerate.md#customizing-revision) - autogenerate 동작 사용자 지정에 관한 일반 정보
