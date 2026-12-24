<!-- 원문: https://hypothesis.readthedocs.io/en/latest/extensions.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 서드파티 확장

Hypothesis를 확장하는 오픈 소스 커뮤니티 라이브러리가 많이 있습니다. 이 페이지에는 그중 일부를 나열합니다. PyPI에서 [키워드로](https://pypi.org/search/?q=hypothesis) 또는 [프레임워크 분류자로](https://pypi.org/search/?c=Framework+%3A%3A+Hypothesis) 검색하면 더 찾을 수 있습니다.

여기에 있어야 할 것 같은데 빠진 것이 있다면 알려 주세요!

참고

이 페이지에 실렸다고 해서 Hypothesis 메인테이너가 그 패키지를 보증한다는 뜻은 아닙니다.

## 외부 전략

일부 패키지는 전략을 직접 제공합니다.

- [hypothesis-fspaths](https://pypi.org/project/hypothesis-fspaths/) - 파일 시스템 경로를 생성하는 전략.
- [hypothesis-geojson](https://pypi.org/project/hypothesis-geojson/) - [GeoJson](https://geojson.org/)을 생성하는 전략.
- [hypothesis-geometry](https://pypi.org/project/hypothesis-geometry/) - 기하 객체를 생성하는 전략.
- [hs-dbus-signature](https://pypi.org/project/hs-dbus-signature/) - 임의의 [D-Bus 시그니처](https://www.freedesktop.org/wiki/Software/dbus/)를 생성하는 전략.
- [hypothesis-sqlalchemy](https://pypi.org/project/hypothesis-sqlalchemy/) - [SQLAlchemy](https://pypi.org/project/SQLAlchemy/) 객체를 생성하는 전략.
- [hypothesis-ros](https://pypi.org/project/hypothesis-ros/) - [Robot Operating System](https://www.ros.org/)의 메시지와 매개변수를 생성하는 전략.
- [hypothesis-csv](https://pypi.org/project/hypothesis-csv/) - CSV 파일을 생성하는 전략.
- [hypothesis-networkx](https://pypi.org/project/hypothesis-networkx/) - [networkx](https://pypi.org/project/networkx/) 그래프를 생성하는 전략.
- [hypothesis-bio](https://pypi.org/project/hypothesis-bio/) - DNA, 코돈, FASTA 및 FASTQ 형식 같은 생물정보학 데이터를 위한 전략.
- [hypothesis-rdkit](https://pypi.org/project/hypothesis-rdkit/) - RDKit 분자와 SMILES, mol 블록 같은 표현을 생성하는 전략
- [hypothesmith](https://pypi.org/project/hypothesmith/) - 문법적으로 유효한 Python 코드를 생성하는 전략.
- [hypothesis-torch](https://pypi.org/project/hypothesis-torch/) - 다양한 [Pytorch](https://pytorch.org/) 구조(텐서와 모듈 포함)를 생성하는 전략.
- [hypothesis-awkward](https://pypi.org/project/hypothesis-awkward/) - [Awkward Array](https://awkward-array.org/)의 배열, 타입 및 기타 객체를 생성하는 전략.

다른 패키지들은 다른 스키마로부터 전략을 추론하는 함수를 제공합니다.

- [hypothesis-jsonschema](https://pypi.org/project/hypothesis-jsonschema/) - [JSON 스키마](https://json-schema.org/)에서 전략을 추론합니다.
- [lollipop-hypothesis](https://pypi.org/project/lollipop-hypothesis/) - [lollipop](https://pypi.org/project/lollipop/) 스키마에서 전략을 추론합니다.
- [hypothesis-drf](https://pypi.org/project/hypothesis-drf/) - [djangorestframework](https://pypi.org/project/djangorestframework/) serialiser에서 전략을 추론합니다.
- [hypothesis-graphql](https://pypi.org/project/hypothesis-graphql/) - [GraphQL 스키마](https://graphql.org/)에서 전략을 추론합니다.
- [hypothesis-mongoengine](https://pypi.org/project/hypothesis-mongoengine/) - [mongoengine](https://pypi.org/project/mongoengine/) 모델에서 전략을 추론합니다.
- [hypothesis-pb](https://pypi.org/project/hypothesis-pb/) - [Protocol Buffer](https://protobuf.dev/) 스키마에서 전략을 추론합니다.

그 밖에 [“hypothesis” 진입점](#entry-points) 같은 사용자 정의 통합을 제공하는 패키지도 있습니다.

- [deal](https://pypi.org/project/deal/)은 Hypothesis 지원이 내장된 계약에 의한 설계(design-by-contract) 라이브러리입니다.
- [icontract-hypothesis](https://pypi.org/project/icontract-hypothesis/)는 [icontract](https://pypi.org/project/icontract/) 코드 계약에서 전략을 추론합니다.
- [pandera](https://pypi.org/project/pandera/) 스키마에는 모두 `.strategy()` 메서드가 있으며, 이 메서드는 스키마에 맞는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html)의 전략을 반환합니다.
- [Pydantic](https://pypi.org/project/pydantic/)은 제약이 있는 타입을 자동으로 등록하므로, 내부 구현과 관계없이 [`builds()`](reference/strategies.md#hypothesis.strategies.builds "hypothesis.strategies.builds")와 [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")이 “그냥 동작”합니다.

## 그 밖의 멋진 것들

[Tyche](https://marketplace.visualstudio.com/items?itemName=HarrisonGoldstein.tyche)([소스](https://github.com/tyche-pbt))는 생성된 입력의 분포와 그 결과인 코드 커버리지를 비롯해 속성 기반 테스트에 관한 실시간 정보를 제공하는 VSCode 확장입니다. [연구 논문은 여기에서 읽을 수 있습니다](https://harrisongoldste.in/papers/uist23.pdf).

[schemathesis](https://pypi.org/project/schemathesis/)는 [Open API / Swagger 명세](https://swagger.io/)로 만든 웹 애플리케이션을 테스트하는 도구입니다. 스키마를 읽고, 애플리케이션이 스키마를 준수하는지 확인하는 테스트 케이스를 생성합니다. 테스트 대상 애플리케이션은 어떤 언어로 작성되어도 되며, 지원하는 형식의 유효한 API 스키마만 있으면 됩니다. CLI와 편리한 [pytest](https://pypi.org/project/pytest/) 통합을 포함합니다. Hypothesis와 [hypothesis-jsonschema](https://pypi.org/project/hypothesis-jsonschema/)를 기반으로 하며, 앞서 나온 [swagger-conformance](https://pypi.org/project/swagger-conformance/) 라이브러리에서 영감을 받았습니다.

[Trio](https://trio.readthedocs.io/)는 “사용성과 정확성에 집착하는” 비동기 프레임워크이므로 당연히 Hypothesis와 함께 동작합니다! [pytest-trio](https://pypi.org/project/pytest-trio/)에는 Trio 방식의 비동기 테스트 함수에서 `@given(...)`이 동작하게 하는 [사용자 정의 훅](reference/api.md#custom-function-execution)이 들어 있고, [hypothesis-trio](https://pypi.org/project/hypothesis-trio/)에는 동시성 프로그램을 지원하는 상태 기반 테스트 확장이 들어 있습니다.

[pymtl3](https://pypi.org/project/pymtl3/)는 “다단계 하드웨어 모델링을 지원하는 오픈 소스 Python 기반 하드웨어 생성, 시뮬레이션, 검증 프레임워크”입니다. 함수 수준부터 레지스터 전송 수준, 나아가 하드웨어까지 모든 수준이 서로 동등한지 확인하는 Hypothesis 통합을 함께 제공합니다.

[battle-tested](https://pypi.org/project/battle-tested/)는 온갖 입력을 시도하고 무슨 일이 일어나는지 보고하여 코드가 어떻게 실패할 수 있는지 보여 주는 퍼징 도구입니다.

[pytest-subtesthack](https://pypi.org/project/pytest-subtesthack/)은 [issue #377](https://github.com/HypothesisWorks/hypothesis/issues/377)의 우회책 역할을 합니다.

[returns](https://pypi.org/project/returns/)는 Hypothesis를 사용해 고차 카인드 타입(Higher Kinded Types)이 펑터, 어플리커티브, 모나드 등의 법칙을 올바르게 구현하는지 검증합니다. 이로써 선언적 접근 방식을 전통적인 Python다운 코드와 결합할 수 있습니다.

[icontract-hypothesis](https://pypi.org/project/icontract-hypothesis/)에는 테스트 파일용 [ghostwriter](reference/integrations.md#ghostwriter)와 [icontract-hypothesis-vim](https://github.com/mristin/icontract-hypothesis-vim), [icontract-hypothesis-pycharm](https://github.com/mristin/icontract-hypothesis-pycharm), [icontract-hypothesis-vscode](https://github.com/mristin/icontract-hypothesis-vscode) 같은 IDE 통합이 포함되어 있습니다. 계약이 전혀 없는 함수라도 타입 어노테이션만 있으면 키를 몇 번 누르는 것만으로 간단한 ‘스모크 테스트’를 실행할 수 있습니다!

## 확장 작성하기

참고

자세한 내용은 [CONTRIBUTING.rst](https://github.com/HypothesisWorks/hypothesis/blob/master/CONTRIBUTING.rst)를 참고하세요.

새 전략은 Hypothesis에 추가할 수도 있고 PyPI에 외부 패키지로 게시할 수도 있습니다. 대부분의 전략은 어느 쪽이든 괜찮습니다. 확신이 서지 않으면 물어보세요!

일반적으로 외부에서 작업하는 편이 훨씬 쉽습니다. 실험할 자유가 더 많고 안정성과 API 스타일에 대한 요구 사항이 더 적기 때문입니다. 풀 리퀘스트뿐 아니라 외부 패키지도 기꺼이 검토하고 돕겠습니다!

확장을 작성하려 한다면 이름을 `hypothesis-{something}`으로 지어 주세요. 표준 접두사를 쓰면 커뮤니티가 더 잘 드러나고 확장을 검색하기도 쉬워집니다. 그리고 `Framework :: Hypothesis` trove 분류자를 꼭 사용하세요!

반면에 내부에 포함되면 (필요한 경우) 더 깊은 구현 기능을 사용할 수 있고 유지 보수에 관해 더 나은 장기적 보장을 받습니다. 특히 다른 전략을 더 쉽게 구현하게 해 주는 새로운 조합 가능한 기본 요소나, 표준 라이브러리에서 널리 쓰이는 타입에 관한 풀 리퀘스트를 환영합니다. 다른 것들을 위한 전략도 환영합니다. 외부 의존성이 있는 것은 `hypothesis.extra`에 들어갑니다.

어서션 헬퍼 같은 도구는 현재 테스트가 Hypothesis를 사용하고 있는지 확인해야 할 수도 있습니다. 이에 대해서는 [`currently_in_test_context()`](reference/api.md#hypothesis.currently_in_test_context "hypothesis.currently_in_test_context")를 참고하세요.

## 진입점을 통한 Hypothesis 통합

사용자 정의 타입을 위한 Hypothesis 전략을 업스트림 라이브러리의 일부로 또는 서드파티 확장으로 배포하려는 경우 한 가지 문제가 있습니다. [`from_type()`](reference/strategies.md#hypothesis.strategies.from_type "hypothesis.strategies.from_type")은 해당하는 [`register_type_strategy()`](reference/strategies.md#hypothesis.strategies.register_type_strategy "hypothesis.strategies.register_type_strategy") 호출 뒤에만 동작하며, [`register_random()`](reference/strategies.md#hypothesis.register_random "hypothesis.register_random")에도 같은 문제가 있습니다. 따라서 다음 중 하나를 해야 합니다.

- *여러분의* 라이브러리가 임포트될 때 Hypothesis를 임포트해 전략을 등록하려고 시도해야 합니다. 하지만 이는 테스트할 때만 유용합니다. 또는
- 사용자가 테스트를 실행하기 전에 여러분이 제공하는 ‘전략 등록’ 헬퍼를 호출해야 합니다.

[진입점](https://setuptools.pypa.io/en/latest/userguide/entry_point.html)은 후자를 자동화하는 Python의 표준 방법입니다. `pyproject.toml`에 `"hypothesis"` 진입점을 등록하면 *hypothesis*가 임포트될 때 이를 자동으로 임포트하고 실행합니다. Hypothesis를 이미 사용하고 있지 않으면 아무 일도 일어나지 않으며, 하위 사용자에게는 전혀 티가 나지 않습니다!

예를 살펴보겠습니다. 먼저 Hypothesis와 관련된 모든 설정 작업을 하는 함수를 패키지 어딘가에 추가합니다.

```python
# mymodule.py

class MyCustomType:
    def __init__(self, x: int):
        assert x >= 0, f"got {x}, but only positive numbers are allowed"
        self.x = x

def _hypothesis_setup_hook():
    import hypothesis.strategies as st

    st.register_type_strategy(MyCustomType, st.integers(min_value=0))
```

그런 다음 이를 `"hypothesis"` 진입점으로 선언합니다.

```toml
# pyproject.toml

# You can list a module to import by dotted name
[project.entry-points.hypothesis]
_ = "mymodule.a_submodule"

# Or name a specific function, and Hypothesis will call it for you
[project.entry-points.hypothesis]
_ = "mymodule:_hypothesis_setup_hook"
```

이것으로 끝입니다!

**HYPOTHESIS_NO_PLUGINS**
  이 변수를 설정하면 모든 hypothesis 플러그인의 자동 로딩이 비활성화됩니다. 아마 Hypothesis 자체 테스트에만 유용하겠지만, 복잡한 환경에서 유난히 이상한 버그의 원인을 좁히는 데 도움이 될 수 있어 문서화해 둡니다.

### [pytest-cov](https://pypi.org/project/pytest-cov/)와의 상호작용

pytest는 진입점의 플러그인을 특정한 순서로 로드하지 않으므로, Hypothesis 진입점을 사용하면 [pytest-cov](https://pypi.org/project/pytest-cov/)가 시작되기 전에 모듈이 임포트될 수 있습니다. [이는 알려진 문제](https://github.com/pytest-dev/pytest/issues/935)이지만 우회 방법이 있습니다.

**pytest --cov ...** 대신 **coverage run pytest ...**를 사용해 pytest 플러그인을 아예 쓰지 않을 수 있습니다. 또는 진입점을 비활성화하고 대신 `conftest.py`에서 Hypothesis의 pytest 플러그인을 로드하여, 커버리지 측정이 시작된 뒤에 Hypothesis가 로드되도록 할 수 있습니다:

```python
echo "pytest_plugins = ['hypothesis.extra.pytestplugin']\n" > tests/conftest.py
pytest -p "no:hypothesispytest" ...
```

또 다른 방법은 환경 변수가 설정되어 있으면 모든 새 프로세스에서 커버리지를 일찍 자동으로 시작하는 것입니다. 병렬 테스트에서도 잘 동작하므로 Hypothesis의 CI 자체 테스트에서 실제로 사용합니다. 환경의 site-packages에 [.pth 파일을 설치](https://coverage.readthedocs.io/en/latest/subprocess.html)하여 설정합니다:

```python
echo "import coverage; coverage.process_startup()" > \
    "$(python -c 'import sysconfig; print(sysconfig.get_path("purelib"))')/coverage_subprocess.pth"
```

이렇게 하면 모든 구성을 명령줄이 아니라 `.coveragerc`에서 해야 합니다:

```python
[run]
parallel = True
source = ...
```

그런 다음 해당 환경 변수를 설정하고 평소처럼 실행합니다:

```python
export COVERAGE_PROCESS_START=$PATH/.coveragerc
pytest [-n auto] ...
coverage combine
coverage report
```

## Hypothesis의 대체 백엔드

더 보기

대체 백엔드를 직접 구현하는 방법은 [대체 백엔드 인터페이스](reference/lowlevel.md#alternative-backends-internals)도 참고하세요.

Hypothesis는 기본 타입을 생성하는 방법을 Hypothesis에 알려 주는 대체 백엔드를 지원합니다. 이를 통해 데이터베이스와 축소를 비롯한 Hypothesis의 모든 부분과 호환되는 강력한 생성 기법을 사용할 수 있습니다.

Hypothesis에는 다음 백엔드가 포함되어 있습니다.

**hypothesis**
  기본 백엔드입니다.

**hypothesis-urandom**
  기본 백엔드와 같지만, 무작위성의 원천으로 [`random.Random`](../python/library/random.md#random.Random "(in Python v3.15)")의 표준 PRNG 대신 `/dev/urandom`을 사용합니다. 기본값인 `backend="hypothesis"` 대신 이 백엔드를 사용할 유일한 이유는 [Antithesis](https://antithesis.com/)를 함께 쓰는 경우입니다. 이때 Antithesis가 `/dev/urandom`을 변이시켜 Hypothesis가 생성하는 값을 제어할 수 있습니다.

  Windows에서는 `/dev/urandom`을 사용할 수 없으므로, 경고를 내보내고 hypothesis 백엔드로 대체합니다.

**hypofuzz**
  커버리지 기반 퍼징으로 입력을 생성합니다. 자세한 내용은 [HypoFuzz](hypofuzz/index.md)를 참고하세요.

  `pip install "hypothesis[fuzz]"`가 필요합니다.

**crosshair**
  z3 같은 SMT 해결기를 사용해 입력을 생성합니다. 코드에 있는 `if` 문이나 `==` 문처럼 만족시키기 어려운 검사를 통과하는 데 특히 효과적입니다.

  `pip install hypothesis[crosshair]`가 필요합니다.

[`settings.backend`](reference/api.md#hypothesis.settings.backend "hypothesis.settings.backend") 설정으로 테스트의 백엔드를 바꿀 수 있습니다. 예를 들어 `pip install hypothesis[crosshair]`를 실행한 뒤에는 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) 백엔드를 통해 [crosshair](https://pypi.org/project/crosshair-tool/)로 SMT를 사용한 입력을 생성할 수 있습니다.

```python
from hypothesis import given, settings, strategies as st

@settings(backend="crosshair")  # pip install hypothesis[crosshair]
@given(st.integers())
def test_needs_solver(x):
    assert x != 123456789
```

대체 백엔드가 찾은 실패는 일반적으로 생성된 입력과 똑같이 데이터베이스에 저장되고 축소되며, 대체로 Hypothesis의 모든 기능과 기대한 대로 상호작용합니다.
