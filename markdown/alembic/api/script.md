<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/script.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 스크립트 디렉터리

[`ScriptDirectory`](#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory") 객체는 파일 시스템에 있는 Alembic 버전 파일에 대한 프로그래밍 방식 접근을 제공합니다.

***class* alembic.script.Script(*module: [ModuleType](../../python/library/types.md#types.ModuleType "(Python v3.15에서)")*, *rev_id: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *path: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [PathLike](../../python/library/os.md#os.PathLike "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*)**
  `versions/` 디렉터리 안의 단일 리비전 파일을 나타냅니다.

  [`Script`](#alembic.script.Script "alembic.script.Script") 인스턴스는 [`ScriptDirectory.iterate_revisions()`](#alembic.script.ScriptDirectory.iterate_revisions "alembic.script.ScriptDirectory.iterate_revisions") 같은 메서드가 반환합니다.

  ***property* doc*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")***
    스크립트에 있는 독스트링을 반환합니다.

  ***property* longdoc*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")***
    스크립트에 있는 독스트링을 반환합니다.

  **module*: ModuleType***
    실제 스크립트 자체를 나타내는 Python 모듈입니다.

  **path*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")***
    스크립트의 파일 시스템 경로입니다.

***class* alembic.script.ScriptDirectory(*dir: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [os.PathLike](../../python/library/os.md#os.PathLike "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *file_template: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = '%(rev)s_%(slug)s'*, *truncate_slug_length: [int](../../python/builtins/functions.md#int "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = 40*, *version_locations: [None](../../python/builtins/constants.md#None "(Python v3.15에서)") | Sequence[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [os.PathLike](../../python/library/os.md#os.PathLike "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]] = None*, *sourceless: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *output_encoding: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'utf-8'*, *timezone: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *hooks: [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[PostWriteHookConfig] = []*, *recursive_version_locations: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *messaging_opts: [MessagingOptions](config.md#alembic.config.MessagingOptions "alembic.config.MessagingOptions") = {}*)**
  Alembic 스크립트 디렉터리에 대한 작업을 제공합니다.

  이 객체는 현재 리비전에 관한 정보를 얻는 데 유용합니다. 특히 데이터베이스의 현재 리비전이 가장 최근 것인지 테스트하려는 경우 “head” 리비전을 얻을 수 있습니다:

  ```python
  from alembic.script import ScriptDirectory
  from alembic.config import Config
  config = Config()
  config.set_main_option("script_location", "myapp:migrations")
  script = ScriptDirectory.from_config(config)

  head_revision = script.get_current_head()
  ```

  **as_revision_number(*id_: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    ‘head’나 ‘base’ 같은 기호 리비전을 실제 리비전 번호로 변환합니다.

  ***classmethod* from_config(*config: [Config](config.md#alembic.config.Config "alembic.config.Config")*) → [ScriptDirectory](#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")**
    주어진 [`Config`](config.md#alembic.config.Config "alembic.config.Config") 인스턴스로 새 [`ScriptDirectory`](#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")를 만듭니다.

    [`Config`](config.md#alembic.config.Config "alembic.config.Config")에는 `script_location` 키만 있으면 됩니다.

  **generate_revision(*revid: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *message: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *head: _RevIdType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *splice: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = False*, *branch_labels: _RevIdType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *version_path: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [os.PathLike](../../python/library/os.md#os.PathLike "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *file_template: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *depends_on: _RevIdType | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kw: Any*) → [Script](#alembic.script.Script "alembic.script.Script") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    새 리비전 파일을 생성합니다.

    주어진 템플릿 인수로 `script.py.mako` 템플릿을 실행하여 새 파일을 만듭니다.

    **매개변수:**
      - **revid** – 문자열 리비전 id입니다. 보통 `alembic.util.rev_id()`에서 옵니다.
      - **message** – 리비전 메시지로, `revision` 명령의 -m 인수로 전달된 것입니다.
      - **head** – 생성의 기준이 될 head 리비전입니다. 브랜치가 없으면 기본값은 현재 “head”이고, 브랜치가 있으면 예외가 발생합니다.
      - **splice** – True이면 “head” 버전이 실제 head가 아니어도 허용합니다. 그렇지 않으면 선택한 head는 head(즉 끝점) 리비전이어야 합니다.

  **get_base() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    “base” 리비전을 문자열로 반환합니다.

    `down_revision`이 None인 스크립트의 리비전 번호입니다.

    스크립트 디렉터리에 여러 base가 있으면 오류가 발생합니다. [`ScriptDirectory.get_bases()`](#alembic.script.ScriptDirectory.get_bases "alembic.script.ScriptDirectory.get_bases")를 사용하는 것이 좋습니다.

  **get_bases() → [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]**
    모든 “base” 리비전을 문자열로 반환합니다.

    `down_revision`이 None인 모든 스크립트의 리비전 번호입니다.

  **get_current_head() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 head 리비전을 반환합니다.

    브랜치 때문에 스크립트 디렉터리에 여러 head가 있으면 오류가 발생합니다. [`ScriptDirectory.get_heads()`](#alembic.script.ScriptDirectory.get_heads "alembic.script.ScriptDirectory.get_heads")를 사용하는 것이 좋습니다.

    **반환:**
      문자열 리비전 번호입니다.

    더 보기

    [`ScriptDirectory.get_heads()`](#alembic.script.ScriptDirectory.get_heads "alembic.script.ScriptDirectory.get_heads")

  **get_heads(*consider_depends_on: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]**
    모든 “버전이 지정된 head” 리비전을 문자열로 반환합니다.

    브랜치가 없으면 보통 길이가 1인 리스트입니다. 스크립트 디렉터리에 head가 하나뿐이면 보통 [`ScriptDirectory.get_current_head()`](#alembic.script.ScriptDirectory.get_current_head "alembic.script.ScriptDirectory.get_current_head") 메서드를 사용할 수 있습니다.

    **매개변수:**
      **consider_depends_on** –

      True이면 `Operations.create_revision.depends_on`을 통해 다른 리비전의 의존성이기도 한 head 리비전은 반환되는 리스트에 포함되지 않습니다. 이는 모든 업그레이드를 실행한 뒤 `alembic_version` 테이블에 존재하게 될 실질적인 head와 일치합니다.

      버전 1.18.5에 추가.

    **반환:**
      문자열 리비전 번호의 리스트입니다.

  **get_revision(*id_: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [Script](#alembic.script.Script "alembic.script.base.Script")**
    주어진 rev id를 가진 [`Script`](#alembic.script.Script "alembic.script.Script") 인스턴스를 반환합니다.

    더 보기

    [`ScriptDirectory.get_revisions()`](#alembic.script.ScriptDirectory.get_revisions "alembic.script.ScriptDirectory.get_revisions")

  **get_revisions(*id_: _GetRevArg*) → [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[Script](#alembic.script.Script "alembic.script.Script"), ...]**
    주어진 rev 식별자, 기호 이름 또는 식별자의 시퀀스를 가진 [`Script`](#alembic.script.Script "alembic.script.Script") 인스턴스를 반환합니다.

  **iterate_revisions(*upper: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *lower: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *kw: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [Iterator](../../python/library/collections.abc.md#collections.abc.Iterator "(Python v3.15에서)")[[Script](#alembic.script.Script "alembic.script.base.Script")]**
    주어진 상위 리비전 식별자에서 시작하여 하위 리비전 식별자에서 끝나는 스크립트 리비전을 순회합니다.

    순회는 각 마이그레이션 스크립트 안의 down_revision 표시만 엄격하게 사용하므로 upper >= lower여야 하며, 그렇지 않으면 아무것도 얻지 못합니다.

    이터레이터는 [`Script`](#alembic.script.Script "alembic.script.Script") 객체를 산출합니다.

    더 보기

    [`RevisionMap.iterate_revisions()`](#alembic.script.revision.RevisionMap.iterate_revisions "alembic.script.revision.RevisionMap.iterate_revisions")

  **run_env() → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    스크립트 환경을 실행합니다.

    기본적으로 마이그레이션 환경에 있는 `env.py` 스크립트를 실행합니다. [`alembic.command`](commands.md#module-alembic.command "alembic.command")의 명령 함수에서만 호출합니다.

  ***property* versions*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")***
    version_locations에 전달된 유일한 경로를 바탕으로 단일 버전 위치를 반환합니다.

    여러 버전 위치가 설정되어 있으면 오류가 발생합니다.

  **walk_revisions(*base: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'base'*, *head: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") = 'heads'*) → [Iterator](../../python/library/collections.abc.md#collections.abc.Iterator "(Python v3.15에서)")[[Script](#alembic.script.Script "alembic.script.base.Script")]**
    모든 리비전을 순회합니다.

    **매개변수:**
      - **base** – base 리비전이거나, 빈 리비전에서 시작하려면 “base”입니다.
      - **head** – head 리비전입니다. 기본값은 모든 head 리비전을 나타내는 “heads”입니다. 단일 head 리비전을 나타내려면 “head”일 수도 있습니다.

## 리비전

[`RevisionMap`](#alembic.script.revision.RevisionMap "alembic.script.revision.RevisionMap") 객체는 리비전 관리의 기반 역할을 하며, [`ScriptDirectory`](#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")에서만 사용합니다.

***exception* alembic.script.revision.CycleDetected(*revisions: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*)**

***exception* alembic.script.revision.DependencyCycleDetected(*revisions: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*)**

***exception* alembic.script.revision.DependencyLoopDetected(*revision: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*)**

***exception* alembic.script.revision.LoopDetected(*revision: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*)**

***exception* alembic.script.revision.MultipleHeads(*heads: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*, *argument: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*)**

***exception* alembic.script.revision.RangeNotAncestorError(*lower: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *upper: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*)**

***exception* alembic.script.revision.ResolutionError(*message: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *argument: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*)**

***class* alembic.script.revision.Revision(*revision: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *down_revision: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *dependencies: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *branch_labels: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  리비전이 있는 객체의 기본 클래스입니다.

  [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision") 클래스는 마이그레이션 스크립트를 나타내는, 더 공개적인 [`Script`](#alembic.script.Script "alembic.script.Script") 객체의 기반입니다. 리비전 관리와 순회의 방식은 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision") 안에 캡슐화되어 있고, [`Script`](#alembic.script.Script "alembic.script.Script")는 이 로직을 버전 디렉터리의 Python 파일에 적용합니다.

  **branch_labels*: [set](../../python/builtins/stdtypes.md#set "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]* *= None***
    이 리비전의 브랜치에 적용할 기호 이름의 문자열/튜플로, 선택 사항입니다

  **dependencies*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")* *= None***
    이 리비전이 의존하는 추가 리비전입니다.

    마이그레이션 관점에서 이 의존성은 down_revision에 더해져 전체 순회를 이룹니다. 하지만 down_revision을 “의존성”과 분리한 것은 많은 브랜치가 있는 이력, 보통 여러 루트가 있는 시나리오를 탐색하는 데 도움을 주기 위한 것입니다.

  **down_revision*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [list](../../python/builtins/stdtypes.md#list "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")* *= None***
    마이그레이션 스크립트 안의 `down_revision` 식별자입니다.

    전체 “down” 리비전 집합은 down_revision + dependencies입니다.

  ***property* is_base*: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")***
    이 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision")이 ‘base’ 리비전이면 True를 반환합니다.

  ***property* is_branch_point*: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")***
    이 [`Script`](#alembic.script.Script "alembic.script.Script")가 브랜치 지점이면 True를 반환합니다.

    브랜치 지점은 둘 이상의 후속 [`Script`](#alembic.script.Script "alembic.script.Script")가 참조하는 [`Script`](#alembic.script.Script "alembic.script.Script")로 정의합니다. 즉, 둘 이상의 [`Script`](#alembic.script.Script "alembic.script.Script")가 이곳을 가리키는 down_revision 식별자를 가지고 있습니다.

  ***property* is_head*: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")***
    이 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision")이 ‘head’ 리비전이면 True를 반환합니다.

    이는 [`ScriptDirectory`](#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory") 안의 다른 [`Script`](#alembic.script.Script "alembic.script.Script")가 이 [`Script`](#alembic.script.Script "alembic.script.Script")를 참조하는지에 따라 결정됩니다. 여러 head가 존재할 수 있습니다.

  ***property* is_merge_point*: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)")***
    이 [`Script`](#alembic.script.Script "alembic.script.Script")가 병합 지점이면 True를 반환합니다.

  **nextrev*: [frozenset](../../python/builtins/stdtypes.md#frozenset "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]* *= frozenset({})***
    down_revision만을 기준으로 한 다음 리비전들입니다.

  **revision*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")* *= None***
    문자열 리비전 번호입니다.

***exception* alembic.script.revision.RevisionError**

***class* alembic.script.revision.RevisionMap(*generator: [Callable](../../python/library/typing.md#typing.Callable "(Python v3.15에서)")[[], [Iterable](../../python/library/collections.abc.md#collections.abc.Iterable "(Python v3.15에서)")[[Revision](#alembic.script.revision.Revision "alembic.script.revision.Revision")]]*)**
  [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision") 객체의 맵을 유지합니다.

  [`RevisionMap`](#alembic.script.revision.RevisionMap "alembic.script.revision.RevisionMap")은 [`ScriptDirectory`](#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")가 [`Script`](#alembic.script.Script "alembic.script.Script") 객체 모음을 유지하고 순회하는 데 사용하며, [`Script`](#alembic.script.Script "alembic.script.Script") 객체 자체는 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision")의 인스턴스입니다.

  새 [`RevisionMap`](#alembic.script.revision.RevisionMap "alembic.script.revision.RevisionMap")을 생성합니다.

  **매개변수:**
    **generator** – 사용할 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision") 인스턴스의 이터러블을 생성하는, 인수가 없는 콜러블입니다. 일반적인 Alembic 사용에서는 보통 [`Script`](#alembic.script.Script "alembic.script.Script") 서브클래스입니다.

  **add_revision(*revision: [Revision](#alembic.script.revision.Revision "alembic.script.revision.Revision")*, *_replace: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    기존 맵에 단일 리비전을 추가합니다.

    이 메서드는 단일 리비전 사용 사례를 위한 것이며, 전체 리비전 맵을 완전히 채우는 데는 적합하지 않습니다.

  **bases**
    모든 “base” 리비전의 문자열입니다.

    `down_revision`이 None이거나 빈 튜플인 리비전입니다.

    **반환:**
      문자열 리비전 번호의 튜플입니다.

  **get_current_head(*branch_label: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    현재 head 리비전을 반환합니다.

    브랜치 때문에 스크립트 디렉터리에 여러 head가 있으면 오류가 발생합니다. [`ScriptDirectory.get_heads()`](#alembic.script.ScriptDirectory.get_heads "alembic.script.ScriptDirectory.get_heads")를 사용하는 것이 좋습니다.

    **매개변수:**
      **branch_label** – 브랜치 이름으로, 선택 사항입니다. 고려할 head를 그 branch_label을 포함하는 것으로 제한합니다.

    **반환:**
      문자열 리비전 번호입니다.

    더 보기

    [`ScriptDirectory.get_heads()`](#alembic.script.ScriptDirectory.get_heads "alembic.script.ScriptDirectory.get_heads")

  **get_revision(*id_: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [Revision](#alembic.script.revision.Revision "alembic.script.revision.Revision") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    주어진 rev id를 가진 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision") 인스턴스를 반환합니다.

    “head”나 “base” 같은 기호 이름이 주어지면 식별자를 현재 head 또는 base 리비전으로 해석합니다. 기호 이름이 여러 개를 가리키면 [`MultipleHeads`](#alembic.script.revision.MultipleHeads "alembic.script.revision.MultipleHeads")가 발생합니다.

    부분 식별자를 지원합니다. 주어진 식별자를 그 문자들로 시작하는 모든 식별자와 대조하며, 정확히 하나가 일치하면 그것으로 전체 리비전이 결정됩니다.

  **get_revisions(*id_: _GetRevArg | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*) → [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[_RevisionOrBase | [None](../../python/builtins/constants.md#None "(Python v3.15에서)"), ...]**
    주어진 rev id 또는 식별자들을 가진 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision") 인스턴스들을 반환합니다.

    단일 식별자, 식별자의 시퀀스 또는 특수 기호 “head”나 “base”를 지정할 수 있습니다. 결과는 하나 이상의 식별자의 튜플이며, “base”의 경우 빈 튜플입니다.

    ‘head’, ‘heads’가 요청되었는데 리비전 맵이 비어 있으면 빈 튜플을 반환합니다.

    부분 식별자를 지원합니다. 주어진 식별자를 그 문자들로 시작하는 모든 식별자와 대조하며, 정확히 하나가 일치하면 그것으로 전체 리비전이 결정됩니다.

  **heads**
    모든 “head” 리비전의 문자열입니다.

    병합되지 않은 브랜치가 없으면 보통 길이가 1인 튜플입니다.

    **반환:**
      문자열 리비전 번호의 튜플입니다.

  **iterate_revisions(*upper: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *lower: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [tuple](../../python/builtins/stdtypes.md#tuple "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), ...] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")*, *implicit_base: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *inclusive: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*, *assert_relative_length: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = True*, *select_for_downgrade: [bool](../../python/builtins/functions.md#bool "(Python v3.15에서)") = False*) → [Iterator](../../python/library/collections.abc.md#collections.abc.Iterator "(Python v3.15에서)")[[Revision](#alembic.script.revision.Revision "alembic.script.revision.Revision")]**
    주어진 상위 리비전 식별자에서 시작하여 하위 리비전 식별자에서 끝나는 스크립트 리비전을 순회합니다.

    순회는 각 마이그레이션 스크립트 안의 down_revision 표시만 엄격하게 사용하므로 upper >= lower여야 하며, 그렇지 않으면 아무것도 얻지 못합니다.

    이터레이터는 [`Revision`](#alembic.script.revision.Revision "alembic.script.revision.Revision") 객체를 산출합니다.

## 쓰기 훅

**alembic.script.write_hooks.register(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [Callable](../../python/library/typing.md#typing.Callable "(Python v3.15에서)")**
  함수를 쓰기 훅으로 등록하는 함수 데코레이터입니다.

  예는 아래에 링크된 문서를 참고하세요.

  더 보기

  [Python 함수로 사용자 지정 훅 작성하기](../autogenerate.md#post-write-hooks-custom)
