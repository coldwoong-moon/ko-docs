<!-- 원문: https://pandas.pydata.org/docs/development/contributing_codebase.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 코드베이스에 기여하기

목차:

- [코드 표준](#code-standards)
- [Pre-commit](#pre-commit)
- [선택적 의존성](#optional-dependencies)
- [이전 버전과의 호환성](#backwards-compatibility)
- [타입 힌트](#type-hints)

  - [스타일 지침](#style-guidelines)
  - [pandas 전용 타입](#pandas-specific-types)
  - [타입 힌트 검증하기](#validating-type-hints)
  - [pandas를 사용하는 코드에서 타입 힌트 테스트하기](#testing-type-hints-in-code-using-pandas)
- [지속적 통합으로 테스트하기](#testing-with-continuous-integration)
- [테스트 주도 개발](#test-driven-development)

  - [테스트 작성하기](#writing-tests)
  - [테스트에서의 임포트](#imports-in-tests)
  - [`pytest` 사용하기](#using-pytest)

    - [테스트 구조](#test-structure)
    - [선호하는 `pytest` 관용구](#preferred-pytest-idioms)
    - [경고 테스트하기](#testing-a-warning)
    - [예외 테스트하기](#testing-an-exception)
    - [파일을 다루는 테스트](#testing-involving-files)
    - [네트워크 연결을 다루는 테스트](#testing-involving-network-connectivity)
    - [예](#example)
- [테스트 스위트 실행하기](#running-the-test-suite)
- [성능 테스트 모음 실행하기](#running-the-performance-test-suite)
- [코드 문서화하기](#documenting-your-code)

## [코드 표준](#id1)

좋은 코드를 쓰는 것은 무엇을 쓰느냐만의 문제가 아닙니다. *어떻게* 쓰느냐의 문제이기도 합니다. [지속적 통합](#contributing-ci) 테스트 중에는 코드의 스타일 오류를 확인하는 여러 도구가 실행됩니다. 경고가 하나라도 발생하면 테스트가 실패합니다. 따라서 좋은 스타일은 pandas에 코드를 제출하기 위한 요건입니다.

다음 절에서 자세히 다루는 `pre-commit`은 기여자가 프로젝트에 기여하기 전에 변경 사항을 확인하는 데 도움을 줍니다

또한 많은 사람이 이 라이브러리를 사용하므로, 많은 사용자 코드를 망가뜨릴 가능성이 있는 갑작스러운 변경을 하지 않는 것이 중요합니다. 즉, 대규모 손상을 피하려면 가능한 한 *이전 버전과 호환*되어야 합니다.

## [Pre-commit](#id2)

또한 [지속적 통합](#contributing-ci)은 [pre-commit 훅](https://pre-commit.com/)을 사용해 `ruff`, `isort`, `clang-format` 등의 코드 서식 검사를 실행합니다. 이 검사에서 경고가 하나라도 나오면 [지속적 통합](#contributing-ci)이 실패하므로 코드를 제출하기 전에 직접 검사를 실행하는 것이 좋습니다. `pre-commit`을 설치하고([개발 환경 설정하기](contributing_environment.md#contributing-environment)의 지침을 따랐다면 이미 설치되어 있어야 합니다) pandas 저장소의 루트에서 다음을 실행하면 됩니다:

```python
pre-commit install
```

이제 각 검사를 직접 실행하지 않아도 변경 사항을 커밋할 때마다 모든 스타일 검사가 실행됩니다. 또한 `pre-commit`을 사용하면 코드 검사가 바뀌어도 더 쉽게 최신 상태를 유지할 수 있습니다.

필요하면 `git commit --no-verify`로 이 검사를 건너뛸 수 있습니다.

워크플로에 `pre-commit`을 넣고 싶지 않더라도 다음 중 하나로 검사를 실행할 수 있습니다:

```python
pre-commit run --files <files you have modified>
pre-commit run --from-ref=upstream/main --to-ref=HEAD --all-files
```

이때 `pre-commit install`을 미리 실행할 필요는 없습니다.

마지막으로, 커밋할 때마다 실행되지는 않지만 지속적 통합 중에는 실행되는 느린 pre-commit 검사도 몇 가지 있습니다. 다음과 같이 직접 실행할 수 있습니다:

```python
pre-commit run --hook-stage manual --all-files
```

참고

더 이상 사용하지 않는 저장소를 정리하려면 주기적으로 `pre-commit gc`를 실행하는 것이 좋을 수 있습니다.

참고

충돌하는 `virtualenv` 설치가 여럿 있으면 오류가 날 수 있습니다. [여기](https://github.com/pypa/virtualenv/issues/1875)를 참고하세요.

또한 [virtualenv의 버그](https://github.com/pypa/virtualenv/issues/1986) 때문에 conda를 사용하면 문제가 생길 수 있습니다. 이를 해결하려면 `virtualenv`를 `20.0.33` 버전으로 내리세요.

참고

최근에 업스트림 브랜치에서 main을 병합했다면 `pre-commit`이 사용하는 의존성 일부가 바뀌었을 수 있습니다. 꼭 [개발 환경을 갱신](contributing.md#contributing-update-dev)하세요.

## [선택적 의존성](#id3)

선택적 의존성(예: matplotlib)은 비공개 도우미 `pandas.compat._optional.import_optional_dependency`로 임포트해야 합니다. 그러면 의존성이 충족되지 않았을 때 일관된 오류 메시지가 보장됩니다.

선택적 의존성을 사용하는 모든 메서드에는 그 선택적 의존성을 찾을 수 없을 때 `ImportError`가 발생하는지 단언하는 테스트가 있어야 합니다. 라이브러리가 있으면 이 테스트는 건너뛰어야 합니다.

모든 선택적 의존성은 [선택적 의존성](../getting_started/install.md#install-optional-dependencies)에 문서화해야 하고, 필요한 최소 버전은 `pandas.compat._optional.VERSIONS` 딕셔너리에 설정해야 합니다.

## [이전 버전과의 호환성](#id4)

이전 버전과의 호환성을 유지하도록 노력해 주세요. pandas에는 많은 사용자와 많은 기존 코드가 있으므로 가능하면 깨뜨리지 마세요. 꼭 깨뜨려야 한다고 생각하면 그 이유를 풀 리퀘스트에 분명히 적으세요. 메서드 시그니처를 바꿀 때도 주의하고 필요한 곳에 사용 중단 경고를 추가하세요. 또한 사용 중단된 함수나 메서드에는 deprecated Sphinx 지시문을 추가하세요.

사용 중단하려는 함수와 인수가 같은 함수가 있으면 `pandas.util._decorators.deprecate`를 사용할 수 있습니다.

```python
from pandas.util._decorators import deprecate

deprecate('old_func', 'new_func', '1.1.0')
```

그렇지 않으면 직접 해야 합니다.

```python
import warnings
from pandas.util._exceptions import find_stack_level

def old_func():
    """Summary of the function.

    .. deprecated:: 1.1.0
       Use new_func instead.
    """
    warnings.warn(
        'Use new_func instead.',
        FutureWarning,
        stacklevel=find_stack_level(),
    )
    new_func()

def new_func():
    pass
```

다음 작업도 필요합니다.

1. 사용 중단된 인수로 호출하면 경고가 발생하는지 단언하는 새 테스트를 작성합니다
2. pandas의 기존 테스트와 코드를 모두 새 인수를 사용하도록 갱신합니다

자세한 내용은 [경고 테스트하기](#contributing-warnings)를 참고하세요.

## [타입 힌트](#id5)

pandas는 [**PEP 484**](https://peps.python.org/pep-0484/) 스타일의 타입 힌트 사용을 강력히 권장합니다. 새로 개발하는 코드에는 타입 힌트가 있어야 하며, 기존 코드에 어노테이션을 다는 풀 리퀘스트도 받습니다!

### [스타일 지침](#id6)

타입 임포트는 `from typing import ...` 규칙을 따라야 합니다. [pre-commit 검사](#contributing-pre-commit)가 코드를 일부 최신 구문을 사용하도록(예: `typing.List` 대신 내장 `list` 사용) 자동으로 다시 쓸 수 있습니다.

코드베이스의 일부 클래스는 내장 이름을 가리는 클래스 변수를 정의할 수 있습니다. 그러면 [Mypy 1775](https://github.com/python/mypy/issues/1775#issuecomment-310969854)에 설명된 문제가 생깁니다. 이에 대비하는 해결책은 내장 이름의 모호하지 않은 별칭을 만들어 어노테이션에 그것을 사용하는 것입니다. 예를 들어 다음과 같은 정의를 만났다고 합시다.

```python
class SomeClass1:
    str = None
```

이에 어노테이션을 다는 알맞은 방법은 다음과 같습니다.

```python
str_type = str

class SomeClass2:
    str: str_type = None
```

분석기보다 자신이 더 잘 안다고 생각할 때 typing 모듈의 `cast`를 사용하고 싶어질 수 있습니다. 특히 사용자 정의 추론 함수를 사용할 때 그렇습니다. 예를 들면 다음과 같습니다.

```python
from typing import cast

from pandas.core.dtypes.common import is_number

def cannot_infer_bad(obj: Union[str, int, float]):

    if is_number(obj):
        ...
    else:  # Reasonably only str objects would reach this but...
        obj = cast(str, obj)  # Mypy complains without this!
        return obj.upper()
```

여기서의 한계는 `is_number`가 `int`와 `float` 타입을 잡아낸다는 것을 사람은 합리적으로 이해할 수 있지만 mypy는 아직 같은 추론을 할 수 없다는 점입니다([mypy #5206](https://github.com/python/mypy/issues/5206)을 참고하세요). 위 코드는 작동하지만 `cast` 사용은 **강력히 만류합니다**. 가능하면 정적 분석을 만족하도록 코드를 리팩터링하는 편이 바람직합니다.

```python
def cannot_infer_good(obj: Union[str, int, float]):

    if isinstance(obj, str):
        return obj.upper()
    else:
        ...
```

사용자 정의 타입과 추론에서는 이것이 항상 가능하지는 않으므로 예외를 두지만, 그런 길로 가기 전에 `cast`를 피하기 위한 모든 노력을 다해야 합니다.

### [pandas 전용 타입](#id7)

pandas에서 흔히 쓰는 전용 타입은 [pandas._typing](https://github.com/pandas-dev/pandas/blob/main/pandas/_typing.py)에 있으며, 해당하는 곳에서는 이를 사용해야 합니다. 이 모듈은 비공개이며 pandas 개발을 위한 것입니다. 사용자가 쓰도록 만든 타입은 [pandas.api.typing.aliases](https://github.com/pandas-dev/pandas/blob/main/pandas/api/typing/aliases.py)에 노출해야 하고, 가능하면 [pandas-stubs](https://github.com/pandas-dev/pandas-stubs) 프로젝트에도 추가하는 것이 좋습니다.

예를 들어 pandas의 많은 함수가 `dtype` 인수를 받습니다. 이는 `"object"` 같은 문자열, `np.int64` 같은 `numpy.dtype`, 심지어 `pd.CategoricalDtype` 같은 pandas `ExtensionDtype`으로도 표현할 수 있습니다. 이 모든 선택지를 매번 어노테이션으로 달아야 하는 부담을 주는 대신, pandas._typing 모듈에서 임포트해 재사용하면 됩니다.

```python
from pandas._typing import Dtype

def as_type(dtype: Dtype) -> ...:
    ...
```

이 모듈은 궁극적으로 “path-like”, “array-like”, “numeric” 등 되풀이해서 쓰는 개념의 타입을 담게 되며, `axis`처럼 흔히 나타나는 매개변수의 별칭도 담을 수 있습니다. 이 모듈은 활발히 개발 중이므로 사용할 수 있는 타입의 최신 목록은 소스를 참고하세요.

### [타입 힌트 검증하기](#id8)

pandas는 [mypy](http://mypy-lang.org)와 [pyright](https://github.com/microsoft/pyright)를 사용해 코드베이스와 타입 힌트를 정적으로 분석합니다. 변경한 뒤에는 다음을 실행해 타입 힌트가 일관된지 확인할 수 있습니다.

```shell
pre-commit run --hook-stage manual --all-files mypy
pre-commit run --hook-stage manual --all-files pyright
pre-commit run --hook-stage manual --all-files pyright_reportGeneralTypeIssues
# the following might fail if the installed pandas version does not correspond to your local git version
pre-commit run --hook-stage manual --all-files stubtest
```

위 명령은 자신의 Python 환경에서 실행합니다.

경고

- 위 명령은 현재 Python 환경을 사용한다는 점에 유의하세요. Python 패키지가 pandas CI가 설치한 것보다 오래되었거나 새것이면 위 명령이 실패할 수 있습니다. `mypy`나 `numpy` 버전이 맞지 않을 때 자주 그렇습니다. [Python 환경을 설정하는 방법](contributing_environment.md#contributing-conda)을 참고하거나, [최근에 성공한 워크플로](https://github.com/pandas-dev/pandas/actions/workflows/code-checks.yml?query=branch%3Amain+is%3Asuccess)를 선택하고 “Docstring validation, typing, and other manual pre-commit hooks” 작업을 선택한 다음 “Set up Conda”와 “Environment info”를 클릭해 pandas CI가 설치하는 버전을 확인하세요.

### [pandas를 사용하는 코드에서 타입 힌트 테스트하기](#id9)

경고

- pandas는 아직 py.typed 라이브러리([**PEP 561**](https://peps.python.org/pep-0561/))가 아닙니다! 로컬에서 pandas를 py.typed 라이브러리로 선언하는 주된 목적은 pandas에 내장된 타입 어노테이션을 테스트하고 개선하는 것입니다.

pandas가 py.typed 라이브러리가 될 때까지는, pandas 설치 폴더에 “py.typed”라는 이름의 빈 파일을 만들어 pandas와 함께 제공되는 타입 어노테이션을 쉽게 실험해 볼 수 있습니다.

```text
python -c "import pandas; import pathlib; (pathlib.Path(pandas.__path__[0]) / 'py.typed').touch()"
```

py.typed 파일이 있으면 타입 검사기는 pandas를 이미 py.typed 라이브러리로 여깁니다. 그래서 타입 검사기가 pandas와 함께 제공되는 타입 어노테이션을 인식하게 됩니다.

## [지속적 통합으로 테스트하기](#id10)

풀 리퀘스트를 제출하면 pandas 테스트 모음이 [GitHub Actions](https://github.com/features/actions/) 지속적 통합 서비스에서 자동으로 실행됩니다. 하지만 풀 리퀘스트를 제출하기 전에 브랜치에서 테스트 모음을 실행하려면 지속적 통합 서비스를 자신의 GitHub 저장소에 연결해야 합니다. 지침은 [GitHub Actions](https://docs.github.com/en/actions/)에 있습니다.

풀 리퀘스트는 빌드가 모두 ‘green’일 때 병합을 검토합니다. 실패하는 테스트가 있으면 빨간 ‘X’가 표시되며, 클릭해 들어가면 실패한 개별 테스트를 볼 수 있습니다. 다음은 녹색 빌드의 예입니다.

![../../../../pandas/_images/ci.png.webp](../../../pandas/_images/ci.png.webp)

## [테스트 주도 개발](#id11)

pandas는 테스트를 중요하게 여기며 기여자가 [테스트 주도 개발(TDD)](https://en.wikipedia.org/wiki/Test-driven_development)을 받아들이기를 강력히 권장합니다. 이 개발 과정은 “매우 짧은 개발 주기의 반복에 의존합니다. 먼저 개발자는 원하는 개선이나 새 함수를 정의하는 (처음에는 실패하는) 자동화된 테스트 케이스를 작성하고, 그런 다음 그 테스트를 통과하는 최소한의 코드를 만듭니다.” 따라서 실제로 코드를 쓰기 전에 테스트를 작성해야 합니다. 원래 GitHub 이슈에서 테스트를 가져올 수 있는 경우가 많습니다. 하지만 추가 사용 사례를 고려하고 그에 맞는 테스트를 작성하는 것은 언제나 가치 있습니다.

테스트가 다루는 코드의 양을 파악하기 위해 [코드 커버리지](https://en.wikipedia.org/wiki/Code_coverage)를 사용합니다. Pandas 안에서 추가하거나 변경하는 코드가 테스트로 다루어지도록 힘쓰기를 권장합니다. 자세한 내용은 [Codecov의 코드 커버리지 대시보드](https://app.codecov.io/github/pandas-dev/pandas)를 참고하세요.

테스트 추가는 pandas에 코드를 푸시한 뒤 가장 자주 받는 요청 중 하나입니다. 따라서 이것이 문제가 되지 않도록 미리 테스트를 작성하는 습관을 들일 가치가 있습니다.

### [테스트 작성하기](#id12)

모든 테스트는 해당 패키지의 `tests` 하위 디렉터리에 두어야 합니다. 이 폴더에는 현재 사용 중인 테스트 예가 많으므로 참고해 보기를 권장합니다.

일반적인 팁으로, 통합 개발 환경(IDE)의 검색 기능이나 터미널의 git grep 명령을 사용해 해당 메서드를 호출하는 테스트 파일을 찾을 수 있습니다. 테스트를 두기에 가장 좋은 위치를 모르겠다면 최선의 추측으로 정하되, 리뷰어가 테스트를 다른 위치로 옮겨 달라고 요청할 수 있습니다.

git grep을 사용하려면 터미널에서 다음 명령을 실행하세요.

`git grep "function_name("`

그러면 저장소의 모든 파일에서 `function_name(` 텍스트를 검색합니다. 코드베이스에서 함수를 빠르게 찾고 그 함수의 테스트를 추가할 가장 좋은 위치를 정하는 데 유용할 수 있습니다.

이상적으로는 테스트가 있을 명백한 장소가 하나, 그리고 오직 하나만 있어야 합니다. 그 이상에 도달할 때까지, 테스트를 둘 위치에 관한 경험칙은 다음과 같습니다.

1. 테스트가 `pd._libs.tslibs`의 코드에만 의존하나요? 이 테스트는 아마 다음 중 하나에 속합니다.

   - tests.tslibs

     참고

     `tests.tslibs`의 어떤 파일도 `pd._libs.tslibs` 밖의 pandas 모듈에서 임포트해서는 안 됩니다
   - tests.scalar
   - tests.tseries.offsets
2. 테스트가 `pd._libs`의 코드에만 의존하나요? 이 테스트는 아마 다음 중 하나에 속합니다.

   - tests.libs
   - tests.groupby.test_libgroupby
3. 산술 또는 비교 메서드에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

   - tests.arithmetic

     참고

     `box_with_array` 픽스처를 사용해 DataFrame/Series/Index/ExtensionArray의 동작을 함께 테스트할 수 있는 테스트를 위한 곳입니다.
   - tests.frame.test_arithmetic
   - tests.series.test_arithmetic
4. 축소 메서드(min, max, sum, prod, …)에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

   - tests.reductions

     참고

     DataFrame/Series/Index/ExtensionArray의 동작을 함께 테스트할 수 있는 테스트를 위한 곳입니다.
   - tests.frame.test_reductions
   - tests.series.test_reductions
   - tests.test_nanops
5. 인덱싱 메서드에 대한 테스트인가요? 테스트가 속할 곳을 정하기 가장 어려운 경우입니다. 이런 테스트가 많고, 그중 다수가 둘 이상의 메서드(예: `Series.__getitem__`과 `Series.loc.__getitem__` 둘 다)를 테스트하기 때문입니다.

   1. Index 메서드(예: `Index.get_loc`, `Index.get_indexer`)를 특정해 테스트하나요? 이 테스트는 아마 다음 중 하나에 속합니다.

      - tests.indexes.test_indexing
      - tests.indexes.fooindex.test_indexing

      그 파일 안에는 `TestGetLoc` 같은 메서드별 테스트 클래스가 있어야 합니다.

      대부분의 경우 이런 테스트에는 `Series`나 `DataFrame` 객체가 필요하지 않습니다.
   2. `xs`, `where`, `take`, `mask`, `lookup`, `insert`처럼 `__getitem__`이나 `__setitem__`이 *아닌* Series 또는 DataFrame 인덱싱 메서드에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

      - tests.frame.indexing.test_methodname
      - tests.series.indexing.test_methodname
   3. `loc`, `iloc`, `at`, `iat` 중 하나에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

      - tests.indexing.test_loc
      - tests.indexing.test_iloc
      - tests.indexing.test_at
      - tests.indexing.test_iat

      알맞은 파일 안에서 테스트 클래스는 인덱서 종류(예: `TestLocBooleanMask`)나 주요 사용 사례(예: `TestLocSetitemWithExpansion`)에 대응합니다.

      여러 인덱싱 메서드를 테스트하는 테스트에 관해서는 D) 절의 참고 사항을 보세요.
   4. `Series.__getitem__`, `Series.__setitem__`, `DataFrame.__getitem__`, `DataFrame.__setitem__`에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

      - tests.series.test_getitem
      - tests.series.test_setitem
      - tests.frame.test_getitem
      - tests.frame.test_setitem

      많은 경우 이런 테스트는 비슷한 여러 메서드를 테스트할 수 있습니다. 예를 들면 다음과 같습니다.

      ```python
      import pandas as pd
      import pandas._testing as tm

      def test_getitem_listlike_of_ints():
          ser = pd.Series(range(5))

          result = ser[[3, 4]]
          expected = pd.Series([2, 3])
          tm.assert_series_equal(result, expected)

          result = ser.loc[[3, 4]]
          tm.assert_series_equal(result, expected)
      ```

      이런 경우 테스트 위치는 테스트하는 *기반* 메서드에 따라 정해야 합니다. 버그 수정에 대한 테스트라면 실제 버그의 위치에 따릅니다. 이 예에서는 `Series.__getitem__`이 `Series.loc.__getitem__`을 호출한다는 것을 알고 있으므로, 이는 *실제로* `loc.__getitem__`에 대한 테스트입니다. 따라서 이 테스트는 `tests.indexing.test_loc`에 속합니다.
6. DataFrame이나 Series 메서드에 대한 테스트인가요?

   1. 플로팅 메서드인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

      - tests.plotting
   2. 입출력(IO) 메서드인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

      - tests.io

        참고

        여기에는 `to_string`이 포함되지만 `tests.frame.test_repr`과 `tests.series.test_repr`에서 테스트하는 `__repr__`은 제외됩니다. 다른 클래스에는 대개 `test_formats` 파일이 있습니다.
   3. 그 밖의 경우 이 테스트는 아마 다음 중 하나에 속합니다.

      - tests.series.methods.test_mymethod
      - tests.frame.methods.test_mymethod

        참고

        `frame_or_series` 픽스처를 사용해 DataFrame/Series가 테스트를 공유할 수 있으면 관례상 `tests.frame` 파일에 둡니다.
7. Series/DataFrame에 의존하지 않는 Index 메서드에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

   - tests.indexes

8. pandas가 제공하는 ExtensionArray(`Categorical`, `DatetimeArray`, `TimedeltaArray`, `PeriodArray`, `IntervalArray`, `NumpyExtensionArray`, `FloatArray`, `BoolArray`, `StringArray`) 중 하나에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

   - tests.arrays
9. *모든* ExtensionArray 서브클래스(“EA 인터페이스”)에 대한 테스트인가요? 이 테스트는 아마 다음 중 하나에 속합니다.

   - tests.extension

### [테스트에서의 임포트](#id13)

최상위 pandas 네임스페이스의 객체는 직접 임포트하지 않고 `pd`를 통해 접근합니다.

```python
import pandas as pd

ser = pd.Series([1, 2, 3])
```

그 밖의 모든 것은 그것을 정의하는 모듈에서 임포트합니다. 예: `import pandas._testing as tm` 또는 `from pandas.core.dtypes.common import is_integer_dtype`. `test-imports` pre-commit 훅은 테스트 파일이 `pandas` 네임스페이스에서 직접 임포트하지 않는지 확인합니다.

### [`pytest` 사용하기](#id14)

#### [테스트 구조](#id15)

기존 pandas 테스트 구조는 *대부분* 클래스 기반입니다. 즉, 테스트가 대개 클래스로 감싸여 있습니다.

```python
class TestReallyCoolFeature:
    def test_cool_feature_aspect(self):
        pass
```

테스트와 개발을 쉽게 해 주는 더 풍부한 테스트 프레임워크인 [pytest](https://docs.pytest.org/en/latest/)를 사용하는 더 *함수적인* 스타일을 선호합니다. 따라서 테스트 클래스를 작성하는 대신 다음과 같이 테스트 함수를 작성합니다.

```python
def test_really_cool_feature():
    pass
```

#### [선호하는 `pytest` 관용구](#id16)

- 이름이 `def test_*`이고 픽스처나 매개변수인 인수*만* 받는 함수형 테스트를 씁니다.
- 스칼라와 참/거짓을 테스트할 때는 단순한 `assert`를 사용합니다
- [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 결과를 비교할 때는 각각 `tm.assert_series_equal(result, expected)`와 `tm.assert_frame_equal(result, expected)`를 사용합니다.
- 여러 경우를 테스트할 때는 [@pytest.mark.parameterize](https://docs.pytest.org/en/latest/how-to/parametrize.html)를 사용합니다.
- 테스트 케이스가 실패할 것으로 예상되면 [pytest.mark.xfail](https://docs.pytest.org/en/latest/reference/reference.html?#pytest.mark.xfail)을 사용합니다.
- 테스트 케이스가 절대 통과할 것으로 예상되지 않으면 [pytest.mark.skip](https://docs.pytest.org/en/latest/reference/reference.html?#pytest.mark.skip)을 사용합니다.
- 테스트 케이스에 특정 마크가 필요하면 [pytest.param](https://docs.pytest.org/en/latest/reference/reference.html?#pytest-param)을 사용합니다.
- 여러 테스트가 설정 객체를 공유할 수 있으면 [@pytest.fixture](https://docs.pytest.org/en/latest/reference/reference.html?#pytest-fixture)를 사용합니다.

경고

`pytest.xfail`(`pytest.mark.xfail`과 다릅니다)은 테스트를 즉시 멈추고 테스트가 실패할지 확인하지 않으므로 사용하지 마세요. 원하는 동작이 그것이라면 대신 `pytest.skip`을 사용하세요.

테스트가 실패하는 것은 알려져 있지만 실패하는 방식을 포착하려는 것이 아니라면 `pytest.mark.xfail`을 사용하세요. 버그가 있는 동작이나 구현되지 않은 기능을 보이는 테스트에 이 메서드를 흔히 사용합니다. 실패하는 테스트의 동작이 불안정하면 `strict=False` 인수를 사용하세요. 그러면 테스트가 우연히 통과해도 pytest가 실패하지 않습니다. `strict=False` 사용은 매우 바람직하지 않으므로 최후의 수단으로만 사용하세요.

pytest의 수집 단계에서 테스트가 알맞게 표시되도록, 테스트 안에서 사용하기보다 `@pytest.mark.xfail` 데코레이터와 `pytest.param` 인수를 우선하세요. 여러 매개변수나 픽스처, 또는 이들의 조합이 얽힌 테스트를 xfail하는 것은 테스트 단계에서만 가능합니다. 그렇게 하려면 `request` 픽스처를 사용하세요.

```python
def test_xfail(request):
    mark = pytest.mark.xfail(raises=TypeError, reason="Indicate why here")
    request.applymarker(mark)
```

xfail은 잘못된 사용자 인수로 인한 실패를 다루는 테스트에 사용하지 않습니다. 이런 테스트에서는 대신 `pytest.raises`를 사용해 올바른 예외 타입과 오류 메시지가 발생하는지 확인해야 합니다.

#### [경고 테스트하기](#id17)

코드 블록에서 경고가 발생하는지 확인하려면 `tm.assert_produces_warning`을 컨텍스트 관리자로 사용하고, `match` 인수로 경고 메시지를 지정하세요.

```python
with tm.assert_produces_warning(DeprecationWarning, match="the warning message"):
    pd.deprecated_function()
```

경고가 예상될 때는 항상 두 인수가 모두 필요합니다. 메시지를 정말로 단언할 수 없는 드문 경우에는 `match=None`을 전달해 확인을 생략하세요.

코드 블록에서 경고가 특별히 발생하지 않아야 한다면 컨텍스트 관리자에 `False`를 전달하세요.

```python
with tm.assert_produces_warning(False):
    pd.no_warning_function()
```

경고를 내보내는 테스트이지만 실제로 경고 자체를 테스트하는 것이 아니라면(예: 앞으로 제거될 예정이거나 서드파티 라이브러리의 동작에 맞추고 있어서), `pytest.mark.filterwarnings`를 사용해 오류를 무시하세요.

```python
@pytest.mark.filterwarnings("ignore:msg:category")
def test_thing(self):
    pass
```

#### [예외 테스트하기](#id18)

구체적인 예외 서브클래스(즉, [`Exception`](../../python/builtins/exceptions.md#Exception "(in Python v3.15)")은 절대 사용하지 않음)와 `match`의 예외 메시지를 지정해 [pytest.raises](https://docs.pytest.org/en/latest/reference/reference.html#pytest-raises)를 컨텍스트 관리자로 사용하세요.

```python
with pytest.raises(ValueError, match="an error"):
    raise ValueError("an error")
```

#### [파일을 다루는 테스트](#id19)

`temp_file` pytest 픽스처는 테스트용 임시 파일 `Pathlib` 객체를 만듭니다.

```python
def test_something(temp_file):
    pd.DataFrame([1]).to_csv(str(temp_file))
```

파일 보존 정책은 [pytest 문서](https://docs.pytest.org/en/latest/how-to/tmp_path.html#the-default-base-temporary-directory)를 참고하세요.

#### [네트워크 연결을 다루는 테스트](#id20)

네트워크 연결이 불안정하고 연결하는 서버를 우리가 소유하지 않으므로 단위 테스트는 인터넷의 공개 데이터 세트에 접근해서는 안 됩니다. 이 상호작용을 모의하려면 [pytest-localserver 플러그인](https://github.com/pytest-dev/pytest-localserver)의 `httpserver` 픽스처를 합성 데이터와 함께 사용하세요.

```python
@pytest.mark.network
@pytest.mark.single_cpu
def test_network(httpserver):
    httpserver.serve_content(content="content")
    result = pd.read_html(httpserver.url)
```

#### [예](#id21)

다음은 즐겨 사용하는 여러 기능을 보여 주는, `pandas/tests/test_cool_feature.py` 파일의 독립적인 테스트 모음 예입니다. 새 테스트에는 GitHub 이슈 번호를 주석으로 추가하는 것을 잊지 마세요.

```python
import pytest
import numpy as np
import pandas as pd

@pytest.mark.parametrize('dtype', ['int8', 'int16', 'int32', 'int64'])
def test_dtypes(dtype):
    assert str(np.dtype(dtype)) == dtype

@pytest.mark.parametrize(
    'dtype', ['float32', pytest.param('int16', marks=pytest.mark.skip),
              pytest.param('int32', marks=pytest.mark.xfail(
                  reason='to show how it works'))])
def test_mark(dtype):
    assert str(np.dtype(dtype)) == 'float32'

@pytest.fixture
def series():
    return pd.Series([1, 2, 3])

@pytest.fixture(params=['int8', 'int16', 'int32', 'int64'])
def dtype(request):
    return request.param

def test_series(series, dtype):
    # GH <issue_number>
    result = series.astype(dtype)
    assert result.dtype == dtype

    expected = pd.Series([1, 2, 3], dtype=dtype)
    tm.assert_series_equal(result, expected)
```

이 테스트를 실행하면 다음과 같은 결과가 나옵니다.

```shell
((pandas) bash-3.2$ pytest  test_cool_feature.py  -v
=========================== test session starts ===========================
platform darwin -- Python 3.6.2, pytest-3.6.0, py-1.4.31, pluggy-0.4.0
collected 11 items

tester.py::test_dtypes[int8] PASSED
tester.py::test_dtypes[int16] PASSED
tester.py::test_dtypes[int32] PASSED
tester.py::test_dtypes[int64] PASSED
tester.py::test_mark[float32] PASSED
tester.py::test_mark[int16] SKIPPED
tester.py::test_mark[int32] xfail
tester.py::test_series[int8] PASSED
tester.py::test_series[int16] PASSED
tester.py::test_series[int32] PASSED
tester.py::test_series[int64] PASSED
```

`parametrized`한 테스트는 이제 테스트 이름으로 접근할 수 있습니다. 예를 들어 `-k int8`로 실행하면 `int8`과 일치하는 테스트*만* 골라 실행할 수 있습니다.

```shell
((pandas) bash-3.2$ pytest  test_cool_feature.py  -v -k int8
=========================== test session starts ===========================
platform darwin -- Python 3.6.2, pytest-3.6.0, py-1.4.31, pluggy-0.4.0
collected 11 items

test_cool_feature.py::test_dtypes[int8] PASSED
test_cool_feature.py::test_series[int8] PASSED
```

## [테스트 스위트 실행하기](#id22)

그런 다음 (pandas를 설치하지 않고도) Git 복제본 안에서 다음을 입력해 테스트를 직접 실행할 수 있습니다:

```python
pytest pandas
```

참고

몇몇 테스트가 통과하지 않아도 pandas 설치에 문제가 있는 것은 아닐 수 있습니다. 일부 테스트(예: 일부 SQLAlchemy 테스트)는 추가 설정이 필요하고, 어떤 테스트는 고정되지 않은 라이브러리가 새 버전을 릴리스해서 실패하기 시작할 수 있으며, 또 어떤 테스트는 병렬로 실행하면 불안정할 수 있습니다. 로컬에서 빌드한 버전에서 pandas를 임포트할 수 있다면 설치는 아마 괜찮은 것이므로 기여를 시작할 수 있습니다!

전체 테스트 모음을 실행하기 전에 먼저 변경 사항과 관련된 일부 테스트만 실행하는 것이 좋을 때가 많습니다.

가장 쉬운 방법은 다음과 같습니다:

```python
pytest pandas/path/to/test.py -k regex_matching_test_name
```

또는 다음 구문 중 하나를 사용합니다:

```python
pytest pandas/tests/[test-module].py
pytest pandas/tests/[test-module].py::[TestClass]
pytest pandas/tests/[test-module].py::[TestClass]::[test_method]
```

‘pandas-dev’ 환경에 포함된 [pytest-xdist](https://pypi.org/project/pytest-xdist)를 사용하면 멀티코어 컴퓨터에서 로컬 테스트를 빠르게 할 수 있습니다. pytest를 실행할 때 `-n` 숫자 플래그를 지정하면 지정한 수의 코어에 걸쳐 테스트 실행을 병렬화하며, auto를 지정하면 컴퓨터에서 사용할 수 있는 모든 코어를 활용합니다.

```bash
# Utilize 4 cores
pytest -n 4 pandas

# Utilizes all available cores
pytest -n auto pandas
```

더 빠르게 하고 싶다면 이 명령을 다음과 같이 더 고급으로 사용할 수 있습니다.

```bash
pytest pandas -n 4 -m "not slow and not network and not db and not single_cpu" -r sxX
```

멀티스레드로 인한 성능 향상에 더해, 이 명령은 `-m` 마크 플래그로 일부 테스트를 건너뛰어 테스트 속도를 높입니다.

- slow: 오래 걸리는 모든 테스트(밀리초가 아니라 초 단위로 생각하세요)
- network: 네트워크 연결이 필요한 테스트
- db: 데이터베이스(mysql 또는 postgres)가 필요한 테스트. 실행 중인 데이터베이스가 없으면 스스로 건너뛰므로 `-m "not db"`는 데이터베이스를 확인하는 비용을 피할 때만 필요합니다
- single_cpu: 단일 CPU에서만 실행해야 하는 테스트

`high_memory`로 표시된 테스트는 5GB가 넘는 메모리가 필요하므로 요청하지 않으면 건너뜁니다.

```bash
pytest pandas/tests/io/test_parquet.py --run-high-memory
```

자신에게 해당하면 다음 옵션을 켜는 것이 좋을 수 있습니다.

- arm_slow: arm64 아키텍처에서 오래 걸리는 모든 테스트

이 마커들은 [pandas/conftest.py](https://github.com/pandas-dev/pandas/blob/main/pandas/conftest.py) 안의 `PANDAS_MARKERS`라는 리스트에 정의되어 있으니, 관심 있는 새 마커가 생겼는지 확인하고 싶을 때 참고하세요.

`-r` 보고 플래그는 짧은 요약 정보를 표시합니다([pytest 문서](https://docs.pytest.org/en/4.6.x/usage.html#detailed-summary-report)를 참고하세요). 여기서는 다음 항목의 수를 표시합니다.

- s: 건너뛴 테스트
- x: xfail로 처리된 테스트
- X: xpass로 처리된 테스트

요약은 선택 사항이며 추가 정보가 필요하지 않으면 제거할 수 있습니다. 병렬화 옵션을 사용하면 풀 리퀘스트를 제출하기 전에 로컬에서 테스트를 실행하는 시간을 크게 줄일 수 있습니다.

결과에 관해 도움이 필요하면(과거에 그런 일이 있었습니다) 명령을 실행하고 버그 신고를 열기 전에 시드를 설정해 주세요. 그래야 저희가 재현할 수 있습니다. 다음은 Windows에서 시드를 설정하는 예입니다.

```bash
set PYTHONHASHSEED=314159265
pytest pandas -n 4 -m "not slow and not network and not db and not single_cpu" -r sxX
```

Unix에서는 다음을 사용합니다.

```bash
export PYTHONHASHSEED=314159265
pytest pandas -n 4 -m "not slow and not network and not db and not single_cpu" -r sxX
```

자세한 내용은 [pytest](https://docs.pytest.org/en/latest/) 문서를 참고하세요.

또한 임포트한 pandas에서 다음을 실행해

```python
pd.test()
```

비슷하게 테스트를 실행할 수 있습니다.

## [성능 테스트 모음 실행하기](#id23)

성능은 중요하며, 자신의 코드가 성능 회귀를 일으켰는지 고려할 가치가 있습니다. pandas는 중요한 pandas 연산의 성능을 쉽게 지켜볼 수 있도록 [asv 벤치마크](https://github.com/airspeed-velocity/asv)로 옮겨 가는 중입니다. 이 벤치마크는 모두 `pandas/asv_bench` 디렉터리에 있으며, 테스트 결과는 [여기](https://asv-runner.github.io/asv-collection/pandas)에서 볼 수 있습니다.

asv의 모든 기능을 사용하려면 `conda`나 `virtualenv`가 필요합니다. 자세한 내용은 [asv 설치 웹페이지](https://asv.readthedocs.io/en/latest/installing.html)를 확인하세요.

asv를 설치하려면 다음을 실행하세요:

```python
pip install git+https://github.com/airspeed-velocity/asv
```

벤치마크를 실행해야 하면 `asv_bench/`로 디렉터리를 바꾸고 다음을 실행하세요:

```python
asv continuous -f 1.1 upstream/main HEAD
```

`HEAD`를 작업 중인 브랜치 이름으로 바꾸고 10%를 넘게 변한 벤치마크를 보고할 수 있습니다. 이 명령은 기본적으로 `conda`를 사용해 벤치마크 환경을 만듭니다. 대신 virtualenv를 사용하려면 다음과 같이 쓰세요:

```python
asv continuous -f 1.1 -E virtualenv upstream/main HEAD
```

벤치마크를 실행하는 모든 `asv` 명령에 `-E virtualenv` 옵션을 추가해야 합니다. 기본값은 `asv.conf.json`에 정의되어 있습니다.

전체 벤치마크 모음을 실행하는 일은 하드웨어와 자원 사용률에 따라 하루 종일 걸릴 수 있습니다. 하지만 대개는 커밋한 변경이 예상치 못한 성능 회귀를 일으키지 않는다는 것을 보여 주도록 결과의 일부만 풀 리퀘스트에 붙여 넣으면 충분합니다. 정규 표현식을 받는 `-b` 플래그로 특정 벤치마크를 실행할 수 있습니다. 예를 들어 다음은 `pandas/asv_bench/benchmarks/groupby.py` 파일의 벤치마크만 실행합니다:

```python
asv continuous -f 1.1 upstream/main HEAD -b ^groupby
```

파일에서 특정 벤치마크 그룹만 실행하려면 `.`를 구분자로 사용하면 됩니다. 예를 들면 다음과 같습니다:

```python
asv continuous -f 1.1 upstream/main HEAD -b groupby.GroupByMethods
```

위 명령은 `groupby.py`에 정의된 `GroupByMethods` 벤치마크만 실행합니다.

현재 Python 환경에 이미 설치된 버전의 `pandas`를 사용해 벤치마크 모음을 실행할 수도 있습니다. virtualenv나 conda가 없을 때 유용할 수 있습니다. 제자리(in-place) 빌드에서는 `PYTHONPATH="$PWD/.." asv [remaining arguments]`처럼 `PYTHONPATH`를 설정해야 합니다. 다음과 같이 기존 Python 환경으로 벤치마크를 실행할 수 있습니다:

```python
asv run -e -E existing
```

또는 특정 Python 인터프리터를 사용하려면 다음과 같이 합니다:

```python
asv run -e -E existing:python3.6
```

그러면 벤치마크의 stderr가 표시되고, `$PATH`에서 찾은 로컬 `python`을 사용합니다.

벤치마크를 작성하는 방법과 asv를 사용하는 방법은 [asv 문서](https://asv.readthedocs.io/en/latest/writing_benchmarks.html)에서 볼 수 있습니다.

## [코드 문서화하기](#id24)

변경 사항은 `doc/source/whatsnew/vx.y.z.rst`에 있는 릴리스 노트에 반영해야 합니다. 이 파일에는 각 릴리스의 진행 중인 변경 기록이 담겨 있습니다. 수정, 개선 또는 (피할 수 없는) 호환성을 깨는 변경을 문서화하려면 이 파일에 항목을 추가하세요. 항목을 추가할 때는 GitHub 이슈 번호를 꼭 포함하세요(`` :issue:`1234` ``를 사용하며 `1234`는 이슈/풀 리퀘스트 번호입니다). 항목은 완전한 문장과 올바른 문법으로 써야 합니다.

API의 일부를 언급할 때는 Sphinx `:func:`, `:meth:`, `:class:` 지시문을 알맞게 사용하세요. 모든 공개 API 함수와 메서드에 문서 페이지가 있는 것은 아니며, 이상적으로는 링크가 해석될 때만 추가해야 합니다. 대개 이전 버전의 릴리스 노트를 확인하면 비슷한 예를 찾을 수 있습니다.

코드가 버그 수정이라면 해당하는 버그 수정 절에 항목을 추가하세요. `Other` 절에는 추가하지 마세요. 드문 경우에만 그곳에 두어야 합니다. 버그 설명은 가능한 한 간결하게 쓰되, 사용자가 어떻게 그 버그를 만날 수 있는지와 버그 자체에 대한 표시(예: “잘못된 결과를 만듦” 또는 “잘못 예외를 발생시킴”)를 포함해야 합니다. 새 동작도 표시해야 할 수 있습니다.

코드가 개선이라면 기존 문서에 사용 예를 추가해야 할 가능성이 큽니다. [문서](contributing_documentation.md#contributing-documentation)에 관한 절을 따라 할 수 있습니다. 또한 이 기능이 언제 추가되었는지 사용자에게 알리기 위해 `versionadded` 지시문을 사용합니다. 그 Sphinx 구문은 다음과 같습니다.

```rst
.. versionadded:: 2.1.0
```

이렇게 하면 Sphinx 지시문을 둔 곳에 *New in version 2.1.0*이라는 텍스트가 들어갑니다. 새 함수나 메서드([예](https://github.com/pandas-dev/pandas/blob/v0.20.2/pandas/core/frame.py#L1495)) 또는 새 키워드 인수([예](https://github.com/pandas-dev/pandas/blob/v0.20.2/pandas/core/generic.py#L568))를 추가할 때는 docstring에도 넣어야 합니다.
