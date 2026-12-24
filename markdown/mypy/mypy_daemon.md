<!-- 원문: https://mypy.readthedocs.io/en/stable/mypy_daemon.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# Mypy 데몬 (mypy 서버)

mypy를 명령줄 도구로 실행하는 대신, 오래 실행되는 데몬(서버) 프로세스로 실행하고 명령줄 클라이언트를 사용하여 서버에 타입 검사 요청을 보낼 수도 있습니다. 이렇게 하면 이전 실행에서 캐싱한 프로그램 상태가 메모리에 유지되어 실행할 때마다 파일 시스템에서 읽을 필요가 없으므로 mypy가 타입 검사를 훨씬 더 빠르게 수행할 수 있습니다. 서버는 또한 더 세밀한 의존성 추적을 사용하여 해야 할 작업의 양을 줄입니다.

검사할 코드 베이스가 크다면, mypy 데몬을 사용하여 mypy를 실행하는 것이 일반적인 명령줄 `mypy` 도구보다 *10배 이상 빠를* 수 있습니다. 조금씩 편집한 뒤 mypy를 반복해서 실행하는 작업 방식이라면 특히 그렇습니다. 오류를 더 빨리 찾을 수 있으므로 이는 대체로 좋은 방식입니다.

참고

mypy 데몬의 명령줄 인터페이스는 앞으로의 mypy 릴리스에서 바뀔 수 있습니다.

참고

각 mypy 데몬 프로세스는 사용자 한 명과 소스 파일 집합 하나를 지원하며, 한 번에 하나의 타입 검사 요청만 처리할 수 있습니다. 여러 mypy 데몬 프로세스를 실행하여 여러 저장소를 타입 검사할 수 있습니다.

## 기본 사용법

클라이언트 유틸리티 `dmypy`로 mypy 데몬을 제어합니다. 파일(또는 디렉터리) 집합을 타입 검사하려면 `dmypy run -- <flags> <files>`를 사용하세요. 데몬이 실행 중이 아니면 데몬을 시작합니다. `--` 뒤에는 거의 모든 mypy 플래그를 사용할 수 있습니다. 데몬은 항상 현재 호스트에서 실행됩니다. 예는 다음과 같습니다.

```python
dmypy run -- prog.py pkg/*.py
```

설정이나 mypy 버전이 바뀌면 `dmypy run`이 데몬을 자동으로 다시 시작합니다.

첫 실행은 모든 코드를 처리하므로 끝나는 데 시간이 걸릴 수 있지만, 이후 실행은 빠릅니다. 파일을 몇 개만 바꾸었다면 특히 그렇습니다. ([원격 캐싱](additional_features.md#remote-cache)을 사용하여 첫 실행의 속도를 높일 수 있습니다. 코드 베이스가 크면 속도 향상이 상당할 수 있습니다.)

참고

Mypy 0.780에서 dmypy의 임포트 따라가기 지원이 추가되었습니다(기본적으로 활성화). 이 기능은 아직 실험적입니다. `--follow-imports=skip`이나 `--follow-imports=error`를 사용하여 안정적인 기능으로 되돌릴 수 있습니다. 이들이 어떻게 작동하는지에 대한 자세한 내용은 [임포트 따라가기](running_mypy.md#follow-imports)를 참고하세요.

참고

mypy 데몬에는 `--local-partial-types`가 필요하며, mypy 2.0부터 기본적으로 활성화됩니다.

## 데몬 클라이언트 명령

대부분의 용도에는 `dmypy run`으로 충분하지만, 일부 작업 흐름(아마도 [원격 캐싱](additional_features.md#remote-cache)을 사용하는 경우)에는 데몬 프로세스의 수명을 더 정밀하게 제어해야 합니다.

- `dmypy stop`은 데몬을 중지합니다.
- `dmypy start -- <flags>`는 데몬을 시작하지만 파일은 검사하지 않습니다. `--` 뒤에는 거의 모든 mypy 플래그를 사용할 수 있습니다.
- `dmypy restart -- <flags>`는 데몬을 다시 시작합니다. 플래그는 `dmypy start`와 같습니다. 이는 stop 명령 뒤에 start를 실행하는 것과 동등합니다.
- 비활성 상태가 지속되면 데몬이 자동으로 종료되게 하려면 `dmypy run --timeout SECONDS -- <flags>`(또는 `start`나 `restart`)를 사용하세요. 기본적으로 데몬은 명시적으로 중지할 때까지 실행됩니다.
- `dmypy check <files>`는 이미 실행 중인 데몬을 사용하여 파일 집합을 검사합니다.
- `dmypy recheck`는 가장 최근의 `check` 또는 `recheck` 명령과 같은 파일 집합을 검사합니다. ([`--update`](#cmdoption-dmypy-update)와 [`--remove`](#cmdoption-dmypy-remove) 옵션을 사용하여 파일 집합을 바꾸고 처리할 파일을 정할 수도 있습니다.)
- `dmypy status`는 데몬이 실행 중인지 검사합니다. 진단 메시지를 출력하고, 실행 중인 데몬이 있으면 `0`으로 종료합니다.

여기서 설명하지 않은 추가 명령과 명령줄 옵션의 도움말은 `dmypy --help`로, 명령별 옵션의 도움말은 `dmypy <command> --help`로 확인하세요.

## 추가 데몬 플래그

**--status-file FILE**
  데몬의 런타임 상태를 저장하는 상태 파일로 `FILE`을 사용합니다. 보통 데몬 프로세스와 연결에 대한 정보가 담긴 JSON 파일입니다. 기본 경로는 현재 작업 디렉터리의 `.dmypy.json`입니다.

**--log-file FILE**
  데몬의 stdout/stderr를 `FILE`로 보냅니다. 클라이언트가 서버의 트레이스백을 항상 출력하는 것은 아니므로 데몬의 비정상 종료를 디버깅할 때 유용합니다. `start`, `restart`, `run` 명령에서 사용할 수 있습니다.

**--timeout TIMEOUT**
  `TIMEOUT`초 동안 비활성 상태이면 서버를 자동으로 종료합니다. `start`, `restart`, `run` 명령에서 사용할 수 있습니다.

**--update FILE**
  `FILE`을 다시 검사하거나, 검사 중인 파일 집합에 추가하여 검사합니다. 이 옵션은 반복할 수 있으며 `recheck` 명령에서만 사용할 수 있습니다. 기본적으로 mypy는 이전 실행 이후 바뀐 모든 파일과 그 파일에 의존하는 파일을 찾아 검사합니다. 그러나 이 옵션(및/또는 [`--remove`](#cmdoption-dmypy-remove))을 사용하면 mypy는 명시적으로 지정한 파일만 바뀌었다고 가정합니다. 이는 아주 많은 수의 파일을 타입 검사하면서 [watchman](https://facebook.github.io/watchman/)이나 [watchdog](https://pypi.org/project/watchdog/) 같은 빠른 외부 파일 시스템 감시 도구로 편집되거나 삭제된 파일을 알아낼 때 mypy의 속도를 높이는 데만 유용합니다. *참고:* 이 옵션은 결코 필수가 아니며 성능 튜닝을 위해서만 제공됩니다.

**--remove FILE**
  검사 중인 파일 집합에서 `FILE`을 제거합니다. 이 옵션은 반복할 수 있습니다. `recheck` 명령에서만 사용할 수 있습니다. 언제 유용한지는 위의 [`--update`](#cmdoption-dmypy-update)를 참고하세요. *참고:* 이 옵션은 결코 필수가 아니며 성능 튜닝을 위해서만 제공됩니다.

**--fswatcher-dump-file FILE**
  현재 내부 파일 상태에 대한 정보를 수집합니다. `status` 명령에서만 사용할 수 있습니다. `{path: [modification_time, size, content_hash]}` 형식의 JSON을 `FILE`에 덤프합니다. 내장 파일 시스템 감시기를 디버깅할 때 유용합니다. *참고:* 이것은 내부 플래그이며 형식이 바뀔 수 있습니다.

**--perf-stats-file FILE**
  성능 프로파일링 정보를 `FILE`에 씁니다. `check`, `recheck`, `run` 명령에서만 사용할 수 있습니다.

**--export-types**
  나중에 사용할 수 있도록 모든 표현식 타입을 메모리에 저장합니다. 이후의 `dmypy inspect` 호출 속도를 높이는 데 유용합니다(다만 메모리를 더 사용합니다). `check`, `recheck`, `run` 명령에서만 유효합니다.

## 어노테이션의 정적 추론

mypy 데몬은 (실험적인 기능으로) 함수와 메서드 타입 어노테이션의 초안을 정적으로 추론하는 것을 지원합니다. `dmypy suggest FUNCTION`을 사용하면 `(param_type_1, param_type_2, ...) -> ret_type` 형식의 시그니처 초안이 생성됩니다(키워드 전용 인자, `*args`, `**kwargs`를 포함한 모든 인자의 타입이 포함됩니다).

이는 에디터 통합, IDE, 그 밖의 도구(예: [mypy plugin for PyCharm](https://github.com/dropbox/mypy-PyCharm-plugin))가 소스 파일에 어노테이션을 자동으로 추가하거나 함수 시그니처를 제안하는 데 사용하도록 만든 저수준 기능입니다.

다음 예제에서 `format_id()` 함수에는 어노테이션이 없습니다.

```python
def format_id(user):
    return f"User: {user}"

root = format_id(0)
```

`dmypy suggest`는 호출하는 곳, return 문, 그 밖의 휴리스틱(기반 클래스에서 시그니처를 찾는 등)을 사용하여 `format_id()`가 `int` 인자를 받고 `str`을 반환한다고 추론합니다. 함수의 제안된 시그니처를 출력하려면 `dmypy suggest module.format_id`를 사용하세요.

더 일반적으로, 대상 함수는 두 가지 방법으로 지정할 수 있습니다.

- 정규화된 이름, 즉 `[package.]module.[class.]function`.
- 소스 파일에서의 위치, 즉 `/path/to/file.py:line`. 경로는 절대 경로나 상대 경로일 수 있고, `line`은 함수 본문 안의 어떤 줄 번호든 가리킬 수 있습니다.

이 명령은 `Any` 타입이 일부 있는 기존의 부정확한 어노테이션을 대신할 더 정밀한 어노테이션을 찾는 데도 사용할 수 있습니다.

다음 플래그는 `dmypy suggest` 명령의 여러 측면을 사용자 정의합니다.

**--json**
  [PyAnnotate](https://github.com/dropbox/pyannotate)가 읽어 소스 파일에 시그니처를 추가할 수 있도록 시그니처를 JSON으로 출력합니다. JSON은 다음과 같은 모습입니다.

  ```python
  [{"func_name": "example.format_id",
    "line": 1,
    "path": "/absolute/path/to/example.py",
    "samples": 0,
    "signature": {"arg_types": ["int"], "return_type": "str"}}]
  ```

**--no-errors**
  검사한 코드에서 오류를 일으키지 않는 제안만 생성합니다. 기본적으로 mypy는 일부 타입 오류를 일으키더라도 가장 정밀한 타입을 찾으려고 합니다.

**--no-any**
  `Any` 타입이 들어 있지 않은 제안만 생성합니다. 기본적으로 mypy는 `Any` 타입이 들어 있더라도 발견한 가장 정밀한 시그니처를 제안합니다.

**--flex-any FRACTION**
  제안된 시그니처의 타입 중 일정 비율만 `Any` 타입이 되도록 허용합니다. 비율의 범위는 `0`(`--no-any`와 같음)부터 `1`까지입니다.

**--callsites**
  타입을 제안하는 대신 주어진 함수를 호출하는 곳만 찾습니다. 각 호출의 줄 번호와 실제 인자의 타입이 담긴 목록을 생성합니다: `/path/to/file.py:line: (arg_type_1, arg_type_2, ...)`.

**--use-fixme NAME**
  추론할 수 없는 타입에 단순한 `Any` 대신 더미 이름을 사용합니다. 주어진 타입을 추론할 수 없어 수동으로 입력해야 한다는 점을 사용자에게 강조할 때 유용할 수 있습니다.

**--max-guesses NUMBER**
  함수에 대해 시도할 타입의 최대 개수를 설정합니다(기본값: `64`).

## 표현식의 정적 검사

데몬에서는 `dmypy inspect LOCATION` 명령을 사용하여 표현식의 선언된 타입이나 추론된 타입(또는 알려진 어트리뷰트나 정의 위치 같은 표현식에 대한 다른 정보)을 얻을 수 있습니다. 표현식의 위치는 `path/to/file.py:line:column[:end_line:end_column]` 형식으로 지정해야 합니다. 줄과 열은 모두 1부터 시작합니다. 시작 위치와 끝 위치는 모두 포함됩니다. 이 규칙은 mypy가 오류 메시지에서 오류 위치를 출력하는 방식과 일치합니다.

범위가 주어지면(즉, 숫자 4개가 모두 있으면) 정확히 일치하는 표현식만 검사합니다. 위치만 주어지면(즉, 줄과 열을 나타내는 숫자 2개) mypy는 가장 안쪽 표현식부터 시작하여 이 위치를 포함하는 모든 표현식을 검사합니다.

다음 Python 코드 조각을 살펴보세요.

```python
def foo(x: int, longer_name: str) -> None:
    x
    longer_name
```

여기서 `x`의 타입을 알아내려면 `dmypy inspect src.py:2:5:2:5`나 `dmypy inspect src.py:2:5`를 호출해야 합니다. `longer_name`의 경우에는 `dmypy inspect src.py:3:5:3:15`나, 예를 들어 `dmypy inspect src.py:3:10`을 호출해야 합니다. 이 명령은 타입이 채워지도록 데몬이 (예를 들어 `dmypy check`를 사용하여) 구문 분석 오류 없이 성공적으로 타입 검사를 한 뒤에만 유효하다는 점에 유의하세요. 제공된 위치와 일치하는 표현식이 여러 개이면 각 타입을 줄 바꿈으로 구분하여 반환합니다.

중요: [`--export-types`](#cmdoption-dmypy-export-types)로 파일을 검사하는 것을 권장합니다. 그러지 않으면 대부분의 검사가 [`--force-reload`](#cmdoption-dmypy-force-reload) 없이는 작동하지 않기 때문입니다.

**--show INSPECTION**
  발견한 표현식에 대해 실행할 검사의 종류입니다. 현재 지원하는 검사는 다음과 같습니다.

  - `type`(기본값): 주어진 표현식에 대해 가장 잘 알려진 타입을 표시합니다.
  - `attrs`: 표현식에 유효한 어트리뷰트를 표시합니다(예: 자동 완성용). 형식은 `{"Base1": ["name_1", "name_2", ...]; "Base2": ...}`입니다. 이름은 메서드 결정 순서대로 정렬됩니다. 표현식이 모듈을 가리키면 모듈 어트리뷰트는 `"<full.module.name>"` 같은 키 아래에 있습니다.
  - `definition`(실험적): 이름 표현식이나 멤버 표현식의 정의 위치를 표시합니다. 형식은 `path/to/file.py:line:column:Symbol`입니다. 정의가 여러 개 발견되면(예: Union 어트리뷰트) 쉼표로 구분합니다.

**--verbose**
  타입의 문자열 표현을 더 자세하게 합니다(반복 가능). 예를 들어 인스턴스 타입의 짧은 이름(`"str"` 등) 대신 정규화된 이름(`"builtins.str"` 등)을 출력합니다.

**--limit NUM**
  위치가 `line:column`으로 주어지면 데몬이 가장 안쪽 표현식의 검사 결과를 최대 `NUM`개만 반환하게 합니다. 값이 0이면 제한이 없습니다(기본값). 예를 들어 다음 코드에서 `dmypy inspect src.py:4:10 --limit=1`을 호출하면

  ```python
  def foo(x: int) -> str: ..
  def bar(x: str) -> None: ...
  baz: int
  bar(foo(baz))
  ```

  하나의 타입 `"int"`만 출력합니다(이름 표현식 `baz`). limit 옵션이 없으면 `"int"`, `"str"`, `"None"` 세 타입을 모두 출력합니다.

**--include-span**
  이 옵션을 켜면 데몬이 각 검사 결과 앞에 해당 표현식의 전체 범위를 `1:2:1:4 -> "int"` 형식으로 붙입니다. 여러 표현식이 위치와 일치할 때 유용할 수 있습니다.

**--include-kind**
  이 옵션을 켜면 데몬이 각 검사 결과 앞에 해당 표현식의 종류를 `NameExpr -> "int"` 형식으로 붙입니다. 이 옵션과 [`--include-span`](#cmdoption-dmypy-include-span)이 모두 켜져 있으면 `NameExpr:1:2:1:4 -> "int"`처럼 종류가 먼저 나옵니다.

**--include-object-attrs**
  `atts` 검사에서 데몬이 (기본적으로 제외되는) `object`의 어트리뷰트를 포함하게 합니다.

**--union-attrs**
  가능한 표현식 타입 중 일부에만 유효한 어트리뷰트도 포함합니다(기본적으로는 교집합을 반환합니다). 유니언 타입이나 값이 있는 타입 변수에 유용합니다. 예를 들어 다음 코드에서

  ```python
  from typing import Union

  class A:
      x: int
      z: int
  class B:
      y: int
      z: int
  var: Union[A, B]
  var
  ```

  `dmypy inspect --show attrs src.py:10:1` 명령은 `{"A": ["z"], "B": ["z"]}`를 반환하지만, `--union-attrs`를 사용하면 `{"A": ["x", "z"], "B": ["y", "z"]}`를 반환합니다.

**--force-reload**
  검사하기 전에 파일을 강제로 다시 구문 분석하고 다시 타입 검사합니다. 다시 로드하는 것은 느릴 수 있으므로(아주 큰 파일은 최대 몇 초) 기본적으로는 필요할 때만 수행합니다(예를 들어 파일이 캐시에서 로드되지 않았거나 데몬을 처음에 `--export-types` mypy 옵션 없이 실행한 경우).
