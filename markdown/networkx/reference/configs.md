<!-- 원문: https://networkx.org/documentation/stable/reference/configs.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 구성

구성(config)은 라이브러리 수준에서 구성 설정을 저장합니다. 이 설정은 코드에서 하거나 환경 변수로 할 수 있습니다.

**config**
  NetworkXConfig(backend_priority=BackendPriorities(algos=[], generators=[], classes=[]), backends=Config(), cache_converted_graphs=True, fallback_to_nx=False, warnings_to_ignore=set())의 별칭

**class NetworkXConfig(*kwargs*)**
  백엔드 사용 방법 같은 동작을 제어하는 NetworkX의 구성입니다.

  구성을 가져오고 설정할 때 어트리뷰트 표기와 대괄호 표기를 지원합니다:

  ```python
  >>> nx.config.backend_priority == nx.config["backend_priority"]
  True
  ```

  **매개변수:**
    **backend_priority : 백엔드 이름의 리스트, dict 또는 BackendPriorities**
      백엔드가 구현한 함수에 대해 그래프를 백엔드 그래프로 자동 변환하도록 활성화합니다. 먼저 나열된 백엔드가 우선합니다. `algos`, `generators`, `classes`, 그리고 선택적으로 함수 이름을 키로 갖는 중첩 구성입니다. 이 값을 백엔드 이름의 리스트로 설정하면 `nx.config.backend_priority.algos`가 설정됩니다. 자세한 정보는 `help(nx.config.backend_priority)`를 참고하세요. 기본값은 빈 리스트입니다.

    **backends : 백엔드 이름에서 백엔드 Config로의 Config 매핑**
      Config 매핑의 키는 설치된 모든 NetworkX 백엔드의 이름이고, 값은 Config 매핑으로 된 그 백엔드의 구성입니다.

    **cache_converted_graphs : bool**
      True이면 변환된 그래프를 입력 그래프의 캐시에 저장합니다. 그래프 변환은 `backend_priority`의 백엔드를 자동으로 사용할 때나 함수 호출에 `backend=` 키워드 인수를 사용할 때 일어날 수 있습니다. 캐싱은 반복 변환을 피해 성능을 높일 수 있지만 메모리를 더 사용합니다. 캐시된 그래프가 있는 그래프를 수동으로 변경하지 않도록 주의해야 합니다. 예를 들어 `G[u][v][k] = val`은 그래프를 바꾸지만 캐시를 비우지 않습니다. `G.add_edge(u, v, weight=val)` 같은 메서드를 사용하면 일관성을 유지하도록 캐시를 비웁니다. `G.__networkx_cache__.clear()`는 캐시를 수동으로 비웁니다. 기본값은 True입니다.

    **fallback_to_nx : bool**
      True이면 입력 그래프의 백엔드가 구현하지 않은 디스패치 가능한 함수를 기본 “networkx” 구현으로 “대체(fall back)”해 실행합니다. 백엔드 그래프가 디스패치 가능한 함수에 전달되면, 기본 동작은 가능하면 그 백엔드의 구현을 사용하고 불가능하면 예외를 발생시키는 것입니다. `fallback_to_nx`를 활성화하면 예외를 발생시키는 대신 networkx 구현을 대체 구현으로 사용하며, 백엔드 그래프를 networkx 호환 그래프로 변환합니다. 기본값은 False입니다.

    **warnings_to_ignore : 문자열의 집합**
      NetworkX의 어떤 경고를 내지 않을지 제어합니다. 유효한 요소는 다음과 같습니다.

      - `"cache"`: `G.__networkx_cache__`의 캐시된 값을 사용할 때.

  참고 사항

  환경 변수를 사용해 일부 기본 구성을 제어할 수 있습니다.

  - `NETWORKX_BACKEND_PRIORITY`: 쉼표로 구분한 이름으로 `backend_priority.algos`를 설정합니다.
  - `NETWORKX_CACHE_CONVERTED_GRAPHS`: 비어 있지 않으면 `cache_converted_graphs`를 True로 설정합니다.
  - `NETWORKX_FALLBACK_TO_NX`: 비어 있지 않으면 `fallback_to_nx`를 True로 설정합니다.
  - `NETWORKX_WARNINGS_TO_IGNORE`: 쉼표로 구분한 이름으로 `warnings_to_ignore`를 설정합니다.

  그리고 `backend_priority`를 더 세밀하게 제어하는 데 다음과 같은 변수를 사용할 수 있습니다.

  - `NETWORKX_BACKEND_PRIORITY_ALGOS`: `backend_priority.algos`를 설정하는 `NETWORKX_BACKEND_PRIORITY`와 같습니다.

  이것은 전역 구성입니다. 여러 스레드에서 사용할 때는 주의하세요.

**class Config(*kwargs*)**
  NetworkX 구성의 기반 클래스입니다.

  이를 사용해 구성을 만드는 방법은 두 가지입니다. 권장하는 방법은 문서와 어노테이션을 갖춘 `Config`의 서브클래스를 만드는 것입니다.

  ```python
  >>> class MyConfig(Config):
  ...     '''Breakfast!'''
  ...
  ...     eggs: int
  ...     spam: int
  ...
  ...     def _on_setattr(self, key, value):
  ...         assert isinstance(value, int) and value >= 0
  ...         return value
  >>> cfg = MyConfig(eggs=1, spam=5)
  ```

  다른 방법은 초기 구성을 `Config` 인스턴스에 키워드 인수로 전달하는 것입니다.

  ```python
  >>> cfg1 = Config(eggs=1, spam=5)
  >>> cfg1
  Config(eggs=1, spam=5)
  ```

  정의한 뒤에는 기본적으로 구성 항목을 수정할 수는 있지만 추가하거나 삭제할 수는 없습니다. `Config`는 `Mapping`이며, 어트리뷰트나 대괄호로 구성을 가져오고 설정할 수 있습니다.

  ```python
  >>> cfg.eggs = 2
  >>> cfg.eggs
  2
  >>> cfg["spam"] = 42
  >>> cfg["spam"]
  42
  ```

  편의를 위해 “with” 문으로 컨텍스트 안에서 구성을 설정할 수도 있습니다.

  ```python
  >>> with cfg(spam=3):
  ...     print("spam (in context):", cfg.spam)
  spam (in context): 3
  >>> print("spam (after context):", cfg.spam)
  spam (after context): 42
  ```

  서브클래스는 할당되는 값이 유효한지 확인하기 위해 (위 예제에서처럼) `_on_setattr`를 정의할 수도 있습니다.

  ```python
  >>> cfg.spam = -1
  Traceback (most recent call last):
      ...
  AssertionError
  ```

  구성을 추가하고 삭제할 수 있는 더 유연한 구성 객체가 필요하면 서브클래스를 정의할 때 `strict=False`를 전달하세요.

  ```python
  >>> class FlexibleConfig(Config, strict=False):
  ...     default_greeting: str = "Hello"
  >>> flexcfg = FlexibleConfig()
  >>> flexcfg.name = "Mr. Anderson"
  >>> flexcfg
  FlexibleConfig(default_greeting='Hello', name='Mr. Anderson')
  ```
