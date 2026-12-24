<!-- 원문: https://docs.python.org/3.15/library/warnings.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `warnings` — 경고 제어

**소스 코드:** [Lib/warnings.py](https://github.com/python/cpython/tree/3.15/Lib/warnings.py)

---

경고 메시지는 일반적으로 프로그램에서 사용자에게 (일반적으로) 예외를 발생시키거나 프로그램을 종료하는 것을 보증하지 않는 특정 조건에 대해 경고하는 것이 유용한 상황 상황에서 발행됩니다. 예를 들어, 프로그램이 더는 사용되지 않는 모듈을 사용할 때 경고를 발행하려고 할 수 있습니다.

파이썬 프로그래머는 이 모듈에 정의된 [`warn()`](#warnings.warn "warnings.warn") 함수를 호출하여 경고를 발행합니다. (C 프로그래머는 [`PyErr_WarnEx()`](https://docs.python.org/3.15/c-api/exceptions.html#c.PyErr_WarnEx "PyErr_WarnEx")를 사용합니다; 자세한 내용은 [예외 처리](https://docs.python.org/3.15/c-api/exceptions.html#exceptionhandling)를 참조하십시오).

경고 메시지는 일반적으로 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 기록되지만, 모든 경고를 무시하는 것에서 예외로 변경하는 것에 이르기까지 배치를 유연하게 변경할 수 있습니다. 경고의 처리는 [경고 범주](#warning-categories), 경고 메시지의 텍스트 및 발행된 소스 위치에 따라 달라질 수 있습니다. 같은 소스 위치에 대한 특정 경고의 반복은 일반적으로 억제됩니다.

경고 제어에는 두 가지 단계가 있습니다; 첫째, 경고가 발행될 때마다, 메시지를 발행할지를 결정합니다; 다음으로, 메시지가 발행된다면, 사용자 설정 가능한 훅을 사용하여 포맷되고 인쇄됩니다.

경고 메시지를 발행할지는 [경고 필터](#warning-filter)에 의해 제어되며, 이는 일치 규칙과 조치의 시퀀스입니다. [`filterwarnings()`](#warnings.filterwarnings "warnings.filterwarnings")를 호출하여 규칙을 필터에 추가하고 [`resetwarnings()`](#warnings.resetwarnings "warnings.resetwarnings")를 호출하여 기본 상태로 재설정할 수 있습니다.

경고 메시지의 인쇄는 [`showwarning()`](#warnings.showwarning "warnings.showwarning")을 호출하여 수행되며, 이는 재정의될 수 있습니다; 이 함수의 기본 구현은 [`formatwarning()`](#warnings.formatwarning "warnings.formatwarning")을 호출하여 메시지를 포맷하며, 사용자 정의 구현에서도 사용할 수 있습니다.

더 보기

[`logging.captureWarnings()`](logging.md#logging.captureWarnings "logging.captureWarnings")를 사용하면 표준 로깅 인프라로 모든 경고를 처리할 수 있습니다.

## 경고 범주

경고 범주를 나타내는 여러 가지 내장 예외가 있습니다. 이 범주화는 경고 그룹을 필터링하는 데 유용합니다.

이들은 기술적으로 [내장 예외](../builtins/exceptions.md#warning-categories-as-exceptions)이지만, 개념적으로 경고 메커니즘에 속하기 때문에 여기에서 설명합니다.

사용자 코드는 표준 경고 범주 중 하나를 서브 클래싱 하여 추가 경고 범주를 정의할 수 있습니다. 경고 범주는 항상 [`Warning`](../builtins/exceptions.md#Warning "Warning") 클래스의 서브 클래스여야 합니다.

다음과 같은 경고 범주 클래스가 현재 정의되어 있습니다:

| 클래스 | 설명 |
| --- | --- |
| [`Warning`](../builtins/exceptions.md#Warning "Warning") | 경고 범주의 베이스 클래스. [`Exception`](../builtins/exceptions.md#Exception "Exception")의 서브 클래스입니다. |
| [`UserWarning`](../builtins/exceptions.md#UserWarning "UserWarning") | 사용자 코드에 의해 생성된 경고의 베이스 클래스. [`warn()`](#warnings.warn "warnings.warn")의 기본 범주입니다. |
| [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning") | 폐지된 기능에 대한 경고가 다른 파이썬 개발자를 대상으로 할 때, 그러한 경고의 베이스 클래스 (`__main__`에 있는 코드에 의해 유발되지 않는 한 기본적으로 무시됩니다). |
| [`PendingDeprecationWarning`](../builtins/exceptions.md#PendingDeprecationWarning "PendingDeprecationWarning") | 향후 폐지될 기능에 대한 경고의 베이스 클래스 (기본적으로 무시됩니다). |
| [`SyntaxWarning`](../builtins/exceptions.md#SyntaxWarning "SyntaxWarning") | 의심스러운 문법에 대한 경고의 베이스 클래스 (일반적으로 파이썬 소스 코드를 컴파일할 때 방출되므로, 실행 시간 필터로 억제되지 않을 수 있습니다). |
| [`RuntimeWarning`](../builtins/exceptions.md#RuntimeWarning "RuntimeWarning") | 모호한 실행 시간 동작에 대한 경고의 베이스 클래스입니다. |
| [`FutureWarning`](../builtins/exceptions.md#FutureWarning "FutureWarning") | 폐지된 기능에 대한 경고의 베이스 클래스인데, 그 경고가 파이썬으로 작성된 응용 프로그램의 최종 사용자를 대상으로 하는 경우입니다. |
| [`ImportWarning`](../builtins/exceptions.md#ImportWarning "ImportWarning") | 모듈을 임포트 하는 과정에서 유발된 경고의 베이스 클래스 (기본적으로 무시됩니다). |
| [`UnicodeWarning`](../builtins/exceptions.md#UnicodeWarning "UnicodeWarning") | 유니코드와 관련된 경고의 베이스 클래스입니다. |
| [`EncodingWarning`](../builtins/exceptions.md#EncodingWarning "EncodingWarning") | 인코딩과 관련된 경고의 베이스 클래스. 자세한 내용은 [선택적 EncodingWarning](io.md#io-encoding-warning)을 참조하세요. |
| [`BytesWarning`](../builtins/exceptions.md#BytesWarning "BytesWarning") | [`bytes`](../builtins/stdtypes.md#bytes "bytes") 및 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 와 관련된 경고의 베이스 클래스입니다. |
| [`ResourceWarning`](../builtins/exceptions.md#ResourceWarning "ResourceWarning") | 자원 사용과 관련된 경고의 베이스 클래스 (기본적으로 무시됩니다). |

버전 3.7에서 변경: 이전에는 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")과 [`FutureWarning`](../builtins/exceptions.md#FutureWarning "FutureWarning")은 기능이 완전히 제거되었는지 또는 동작을 변경하는지에 따라 구별되었습니다. 이제 의도한 대상과 기본 경고 필터에서 처리하는 방식에 따라 구별됩니다.

## 경고 필터

경고 필터는 경고를 무시, 표시 또는 에러로 전환(예외 발생)할지를 제어합니다.

개념적으로, 경고 필터는 필터 명세의 순서 있는 목록을 유지합니다; 일치가 발견될 때까지 목록의 각 필터 명세에 대해 특정 경고를 일치시킵니다; 필터는 일치의 처리를 결정합니다. 각 항목은 (*action*, *message*, *category*, *module*, *lineno*) 형식의 튜플입니다, 여기서:

- *action*은 다음 문자열 중 하나입니다:

  | 값 | 처리 |
  | --- | --- |
  | `"default"` | 경고가 발행된 각 위치(모듈 + 줄 번호)에 대해 일치하는 경고의 첫 번째 발생을 인쇄합니다 |
  | `"error"` | 일치하는 경고를 예외로 바꿉니다 |
  | `"ignore"` | 일치하는 경고를 인쇄하지 않습니다 |
  | `"always"` | 일치하는 경고를 항상 인쇄합니다 |
  | `"all"` | “always”에 대한 에일리어스 |
  | `"module"` | 경고가 발행된 모듈마다 (줄 번호와 관계없이) 일치하는 경고의 첫 번째 발생을 인쇄합니다 |
  | `"once"` | 위치와 관계없이 일치하는 경고의 첫 번째 발생만 인쇄합니다 |
- *message*는 경고 메시지의 시작 부분이 대소문자를 구분하지 않고 일치해야 하는 정규식을 포함하는 문자열입니다. [`-W`](../using/cmdline.md#cmdoption-W)와 [`PYTHONWARNINGS`](../using/cmdline.md#envvar-PYTHONWARNINGS)에서, *message*가 슬래시(`/`)로 시작하고 끝나면, 위와 같은 정규식을 지정합니다; 그렇지 않으면, *message*의 시작이나 끝에 있는 공백을 무시하고, 경고 메시지의 시작 부분이 (대소문자를 구분하지 않고) 일치해야 하는 리터럴 문자열입니다.
- *category*는 클래스([`Warning`](../builtins/exceptions.md#Warning "Warning")의 서브 클래스)이며, 일치하는 경고 범주는 이것의 서브 클래스여야 합니다.
- *module*은 완전히 정규화된 모듈 이름의 시작 부분이 대소문자를 구분하여 일치해야 하는 정규식을 포함하는 문자열입니다. [`-W`](../using/cmdline.md#cmdoption-W)와 [`PYTHONWARNINGS`](../using/cmdline.md#envvar-PYTHONWARNINGS)에서, *module*이 슬래시(`/`)로 시작하고 끝나면, 위와 같은 정규식을 지정합니다; 그렇지 않으면, *module*의 시작이나 끝에 있는 공백을 무시하고, 완전히 정규화된 모듈 이름이 (대소문자를 구분하여) 같아야 하는 리터럴 문자열입니다.
- *lineno*는 경고가 발생한 줄 번호가 일치해야 하는 정수이거나, 모든 줄 번호와 일치하려면 `0`입니다.

[`Warning`](../builtins/exceptions.md#Warning "Warning") 클래스는 내장 [`Exception`](../builtins/exceptions.md#Exception "Exception") 클래스에서 파생되므로, 경고를 에러로 바꾸려면 단순히 `category(message)`를 raise 합니다.

경고가 보고되고 등록된 필터와 일치하지 않으면 “default” 조치가 적용됩니다 (그래서 그런 이름을 갖고 있습니다).

버전 3.15에서 변경: *message*와 *module*에 대한 정규식 지원이 추가되었습니다.

### 반복된 경고 억제 기준

반복된 경고를 억제하는 필터들은 다음 기준을 적용하여 경고가 반복된 것으로 간주되는지 결정합니다:

- `"default"`: (*message*, *category*, *module*, *lineno*)가 모두 같은 경우에만 경고를 반복된 것으로 간주합니다.
- `"module"`: 줄 번호를 무시하고 (*message*, *category*, *module*)이 같으면 경고를 반복된 것으로 간주합니다.
- `"once"`: 모듈과 줄 번호를 무시하고 (*message*, *category*)가 같으면 경고를 반복된 것으로 간주합니다.

### 경고 필터 설명

경고 필터는 파이썬 인터프리터 명령 줄에 전달된 [`-W`](../using/cmdline.md#cmdoption-W) 옵션과 [`PYTHONWARNINGS`](../using/cmdline.md#envvar-PYTHONWARNINGS) 환경 변수로 초기화됩니다. 인터프리터는 제공된 모든 항목에 대한 인자를 해석하지 않고 [`sys.warnoptions`](sys.md#sys.warnoptions "sys.warnoptions")에 저장합니다; `warnings` 모듈은 처음 임포트 될 때 이것들을 구문 분석합니다 (유효하지 않은 옵션은 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 메시지를 인쇄한 후 무시됩니다).

개별 경고 필터는 콜론으로 구분된 필드의 시퀀스로 지정됩니다:

```python
action:message:category:module:line
```

이러한 각 필드의 의미는 [경고 필터](#warning-filter)에 설명된 대로입니다. 한 줄에 여러 필터를 나열할 때 ([`PYTHONWARNINGS`](../using/cmdline.md#envvar-PYTHONWARNINGS)와 같이), 개별 필터는 쉼표로 구분되고 나중에 나열된 필터가 그 앞에 나열된 필터보다 우선합니다 (왼쪽에서 오른쪽으로 적용되고, 가장 최근에 적용된 필터가 앞서 나온 필터에 우선하기 때문입니다).

일반적으로 사용되는 경고 필터는 모든 경고, 특정 범주의 경고 또는 특정 모듈이나 패키지에서 발생하는 경고에 적용됩니다. 몇 가지 예:

```python
default                      # 모든 경고를 표시합니다 (설사 기본적으로 무시되더라도)
ignore                       # 모든 경고를 무시합니다
error                        # 모든 경고를 에러로 변환합니다
error::ResourceWarning       # ResourceWarning 메시지를 에러로 취급합니다
default::DeprecationWarning  # DeprecationWarning 메시지를 표시합니다
ignore,default:::mymodule    # "mymodule"이 트리거 한 경고만 보고합니다
error:::mymodule             # "mymodule"에서 경고를 에러로 변환합니다
```

### 기본 경고 필터

기본적으로, 파이썬은 [`-W`](../using/cmdline.md#cmdoption-W) 명령 줄 옵션, [`PYTHONWARNINGS`](../using/cmdline.md#envvar-PYTHONWARNINGS) 환경 변수 및 [`filterwarnings()`](#warnings.filterwarnings "warnings.filterwarnings") 호출로 재정의할 수 있는 몇 가지 경고 필터를 설치합니다.

정규 릴리스 빌드에서, 기본 경고 필터에는 다음과 같은 항목이 있습니다 (우선순위 순서로):

```python
default::DeprecationWarning:__main__
ignore::DeprecationWarning
ignore::PendingDeprecationWarning
ignore::ImportWarning
ignore::ResourceWarning
```

[디버그 빌드](../using/configure.md#debug-build)에서, 기본 경고 필터 목록은 비어 있습니다.

버전 3.2에서 변경: [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")은 이제 [`PendingDeprecationWarning`](../builtins/exceptions.md#PendingDeprecationWarning "PendingDeprecationWarning") 에 더해 기본적으로 무시됩니다.

버전 3.7에서 변경: [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")은 `__main__`의 코드에 의해 직접 트리거 될 때 기본적으로 다시 한번 표시됩니다.

버전 3.7에서 변경: [`BytesWarning`](../builtins/exceptions.md#BytesWarning "BytesWarning")은 더는 기본 필터 목록에 나타나지 않으며 대신 [`-b`](../using/cmdline.md#cmdoption-b)가 두 번 지정되면 [`sys.warnoptions`](sys.md#sys.warnoptions "sys.warnoptions")를 통해 구성됩니다.

### 기본 필터 재정의

파이썬으로 작성된 응용 프로그램 개발자는 기본적으로 사용자에게 *모든* 파이썬 수준 경고를 숨기고, 테스트를 실행하거나 달리 응용 프로그램에 대해 작업할 때만 표시하고 싶을 수 있습니다. 필터 구성을 인터프리터에 전달하는 데 사용되는 [`sys.warnoptions`](sys.md#sys.warnoptions "sys.warnoptions") 어트리뷰트는 경고를 비활성화해야 하는지를 나타내는 마커로 사용할 수 있습니다:

```python
import sys

if not sys.warnoptions:
    import warnings
    warnings.simplefilter("ignore")
```

파이썬 코드용 테스트 실행기 개발자는 대신 다음과 같은 코드를 사용하여 테스트 대상 코드에 대해 기본적으로 *모든* 경고가 표시되도록 하는 것이 좋습니다:

```python
import sys

if not sys.warnoptions:
    import os, warnings
    warnings.simplefilter("default") # 이 프로세스의 필터를 변경합니다
    os.environ["PYTHONWARNINGS"] = "default" # 서브 프로세스에도 영향을 줍니다
```

마지막으로, `__main__` 이외의 이름 공간에서 사용자 코드를 실행하는 대화식 셸 개발자는 다음과 같은 코드를 사용하여 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning") 메시지가 기본적으로 표시되도록 하는 것이 좋습니다 (여기서 `user_ns`는 대화식으로 입력된 코드를 실행하는 데 사용되는 모듈입니다):

```python
import warnings
warnings.filterwarnings("default", category=DeprecationWarning,
                                   module=user_ns.get("__name__"))
```

## 일시적인 경고 억제

폐지된 함수처럼, 경고를 발생시킬 것을 알고 있는 코드를 사용하고 있지만, 경고를 보고 싶지 않으면 (명령 줄을 통해 경고가 명시적으로 구성된 경우조차), [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자를 사용하여 경고를 억제할 수 있습니다:

```python
import warnings

def fxn():
    warnings.warn("deprecated", DeprecationWarning)

with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    fxn()
```

컨텍스트 관리자 안에 있는 동안에는 모든 경고가 그냥 무시됩니다. 이를 통해 폐지된 것으로 알려진 코드를 경고를 보지 않고 사용할 수 있으면서, 폐지된 코드를 사용하고 있음을 알지 못할 수 있는 다른 코드에 대한 경고는 억제하지 않을 수 있습니다.

> 참고
>
> 다중 스레드나 비동기 함수를 사용하는 프로그램에서 [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자를 사용할 때의 동시성 안전성에 대한 자세한 내용은 [컨텍스트 관리자의 동시성 안전](#warning-concurrent-safe)를 참조하세요.

## 경고 테스트

코드가 발생시키는 경고를 테스트하려면, [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자를 사용하십시오. 이를 통해 쉽게 테스트할 수 있도록 경고 필터를 일시적으로 변경할 수 있습니다. 예를 들어, 검사할 모든 경고를 캡처하려면 다음을 수행하십시오:

```python
import warnings

def fxn():
    warnings.warn("deprecated", DeprecationWarning)

with warnings.catch_warnings(record=True) as w:
    # Cause all warnings to always be triggered.
    warnings.simplefilter("always")
    # Trigger a warning.
    fxn()
    # Verify some things
    assert len(w) == 1
    assert issubclass(w[-1].category, DeprecationWarning)
    assert "deprecated" in str(w[-1].message)
```

`always` 대신 `error`를 사용하여 모든 경고를 예외로 만들 수도 있습니다. 한 가지 알아야 할 것은 `once` / `default` 규칙으로 인해 경고가 이미 발생했으면, 어떤 필터가 설정되어 있더라도 경고와 관련된 경고 레지스트리가 지워지지 않으면 경고가 다시 표시되지 않는다는 것입니다.

컨텍스트 관리자가 종료되면, 경고 필터는 컨텍스트에 진입했을 때의 상태로 복원됩니다. 이는 테스트가 테스트들 사이에서 예기치 않은 방식으로 경고 필터를 변경하여 불확정적인 테스트 결과로 이어지는 것을 방지합니다.

> 참고
>
> 다중 스레드나 비동기 함수를 사용하는 프로그램에서 [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자를 사용할 때의 동시성 안전성에 대한 자세한 내용은 [컨텍스트 관리자의 동시성 안전](#warning-concurrent-safe)를 참조하세요.

같은 종류의 경고를 발생시키는 여러 작업을 테스트할 때, 각 작업이 새로운 경고를 발생시키는지 확인하는 방식으로 테스트하는 것이 중요합니다 (예를 들어 경고가 예외를 발생시키도록 설정하고 작업이 예외를 일으키는지 확인합니다, 각 작업 후에 경고 목록의 길이가 계속 증가하는지 확인합니다, 또는 각 새 작업 전에 경고 목록에서 이전 항목을 삭제합니다).

## 새 버전의 종속성에 대한 코드 갱신

(파이썬으로 작성된 응용 프로그램의 최종 사용자가 아닌) 파이썬 개발자가 주로 관심을 두는 경고 범주는 기본적으로 무시됩니다.

특히, 이 “기본적으로 무시됨” 목록에는 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")(`__main__`을 제외한 모든 모듈에서)가 포함되어 있습니다. 이는 개발자가 (표준 라이브러리와 제삼자 패키지 모두에서) 호환성을 깨는 향후 API 변경에 대한 시기적절한 알림을 받기 위해 일반적으로 무시되는 경고를 가시화해서 코드를 테스트해야 한다는 것을 의미합니다.

이상적인 경우, 코드에 적절한 테스트 스위트가 있고, 테스트 실행기는 테스트를 실행할 때 모든 경고를 묵시적으로 활성화합니다 ([`unittest`](unittest.md#module-unittest "unittest: Unit testing framework for Python.") 모듈에서 제공하는 테스트 실행기가 이렇게 합니다).

덜 이상적인 경우, [`-Wd`](../using/cmdline.md#cmdoption-W) 를 파이썬 인터프리터에 전달하거나 (`-W default`의 줄임 표현입니다), 환경에 `PYTHONWARNINGS=default`를 설정하여 응용프로그램이 폐지된 인터페이스를 사용하는지를 확인할 수 있습니다. 이를 통해 기본적으로 무시되는 경고를 포함한 모든 경고에 대한 default 처리가 가능합니다. 발생한 경고에 대해 수행할 조치를 변경하려면 `-W`로 전달되는 인자를 변경할 수 있습니다 (예를 들어 `-W error`). 어떤 것이 가능한지에 대한 자세한 내용은 `-W` 플래그를 참조하십시오.

## 사용 가능한 함수

**warnings.warn(*message*, *category=None*, *stacklevel=1*, *source=None*, *, *skip_file_prefixes=()*)**
  경고를 발행하거나, 무시하거나 예외를 발생시킵니다. 주어지면 *category* 인자는 [경고 범주 클래스](#warning-categories)여야 합니다; 기본값은 [`UserWarning`](../builtins/exceptions.md#UserWarning "UserWarning")입니다. 또는, *message*가 [`Warning`](../builtins/exceptions.md#Warning "Warning") 인스턴스일 수 있으며, 이 경우 *category*는 무시되고 `message.__class__`가 사용됩니다. 이 경우, 메시지 텍스트는 `str(message)`입니다. 이 함수는 발행된 특정 경고가 [경고 필터](#warning-filter)에 의해 에러로 변경되면 예외를 발생시킵니다. *stacklevel* 인자는 다음과 같이 파이썬으로 작성된 래퍼 함수에서 사용할 수 있습니다:

  ```python
  def deprecated_api(message):
      warnings.warn(message, DeprecationWarning, stacklevel=2)
  ```

  이것은 경고가 `deprecated_api` 자체의 소스가 아닌 `deprecated_api`의 호출자를 참조하게 합니다 (전자는 경고 메시지의 목적을 무효로 하기 때문입니다).

  *skip_file_prefixes* 키워드 인자를 사용하여 스택 수준을 셀 때 어떤 스택 프레임을 무시할지 지정할 수 있습니다. 이는 상수 *stacklevel*이 모든 호출 경로에 맞지 않거나 유지 보수하기 어려운 경우에, 경고가 항상 패키지 바깥의 호출 지점에 나타나기를 원할 때 유용할 수 있습니다. 제공되면, 문자열의 튜플이어야 합니다. 접두사가 제공되면, stacklevel은 묵시적으로 `max(2, stacklevel)`로 재정의됩니다. 경고가 현재 패키지 바깥의 호출자에게 귀속되도록 하려면 다음과 같이 작성할 수 있습니다:

  ```python
  # example/lower.py
  _warn_skips = (os.path.dirname(__file__),)

  def one_way(r_luxury_yacht=None, t_wobbler_mangrove=None):
      if r_luxury_yacht:
          warnings.warn("Please migrate to t_wobbler_mangrove=.",
                        skip_file_prefixes=_warn_skips)

  # example/higher.py
  from . import lower

  def another_way(**kw):
      lower.one_way(**kw)
  ```

  이렇게 하면 경고가 `example` 패키지 바깥에 있는 호출 코드에 대해서만 `example.lower.one_way()`와 `example.higher.another_way()` 호출 지점을 모두 참조하게 됩니다.

  제공되면, *source*는 [`ResourceWarning`](../builtins/exceptions.md#ResourceWarning "ResourceWarning")을 방출한 파괴된 객체입니다.

  버전 3.6에서 변경: *source* 매개 변수를 추가했습니다.

  버전 3.12에서 변경: *skip_file_prefixes*가 추가되었습니다.

**warnings.warn_explicit(*message*, *category*, *filename*, *lineno*, *module=None*, *registry=None*, *module_globals=None*, *source=None*)**
  이것은 [`warn()`](#warnings.warn "warnings.warn")의 기능에 대한 저수준 인터페이스로, 메시지, 범주, 파일 이름과 줄 번호, 그리고 선택적으로 다른 인자를 명시적으로 전달합니다. *message*는 문자열이고 *category*는 [`Warning`](../builtins/exceptions.md#Warning "Warning")의 서브 클래스여야 합니다. 또는 *message*가 `Warning` 인스턴스일 수 있는데, 이 경우 *category*는 무시됩니다.

  *module*은, 제공된다면, 모듈 이름이어야 합니다. module이 전달되지 않으면, [경고 필터](#warning-filter)의 모듈 정규식은 모든 부모 디렉터리에서 시작하는 경로 구성 요소들로 만들어진 모듈 이름들(`/__init__.py`, `.py`, 그리고 윈도우에서는 `.pyw`를 제거합니다)과, `.py`를 제거한 파일 이름에 대해 검사됩니다. 예를 들어, 파일 이름이 `'/path/to/package/module.py'`이면, `'path.to.package.module'`, `'to.package.module'` `'package.module'`, `'module'` 및 `'/path/to/package/module'`에 대해 검사됩니다.

  *registry*는, 제공된다면, 모듈의 `__warningregistry__` 딕셔너리여야 합니다. registry가 전달되지 않으면, 각 경고는 첫 번째 발생으로 취급됩니다. 즉, 필터 액션 `"default"`, `"module"` 및 `"once"`는 `"always"`로 처리됩니다.

  제공되면, *module_globals*는 경고가 발행되는 코드에서 사용 중인 전역 이름 공간이어야 합니다. (이 인자는 zip 파일이나 다른 파일 시스템이 아닌 임포트 소스에서 찾은 모듈의 소스 표시를 지원하는 데 사용됩니다).

  제공되면, *source*는 [`ResourceWarning`](../builtins/exceptions.md#ResourceWarning "ResourceWarning")을 방출한 파괴된 객체입니다.

  버전 3.6에서 변경: *source* 매개 변수를 추가합니다.

  버전 3.15에서 변경: module이 전달되지 않으면, 경로 자체뿐만 아니라 경로에서 만들어진 모듈 이름들에 대해서도 필터 정규식을 검사합니다.

**warnings.showwarning(*message*, *category*, *filename*, *lineno*, *file=None*, *line=None*)**
  파일에 경고를 기록합니다. 기본 구현은 `formatwarning(message, category, filename, lineno, line)`를 호출하고 결과 문자열을 *file*에 씁니다, *file*의 기본값은 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")입니다. `warnings.showwarning`에 대입하여 이 함수를 임의의 콜러블로 대체할 수 있습니다. *line*은 경고 메시지에 포함될 소스 코드 줄입니다; *line*이 제공되지 않으면, [`showwarning()`](#warnings.showwarning "warnings.showwarning")은 *filename*과 *lineno*로 지정된 줄을 읽으려고 시도합니다.

**warnings.formatwarning(*message*, *category*, *filename*, *lineno*, *line=None*)**
  표준 방식으로 경고를 포맷합니다. 내장된 개행 문자를 포함하고 개행 문자로 끝날 수 있는 문자열을 반환합니다. *line*은 경고 메시지에 포함될 소스 코드 줄입니다; *line*이 제공되지 않으면, [`formatwarning()`](#warnings.formatwarning "warnings.formatwarning")은 *filename*과 *lineno*로 지정된 줄을 읽으려고 시도합니다.

**warnings.filterwarnings(*action*, *message=''*, *category=Warning*, *module=''*, *lineno=0*, *append=False*)**
  [경고 필터 명세](#warning-filter) 목록에 항목을 삽입합니다. 항목은 기본적으로 앞에 삽입됩니다; *append*가 참이면, 끝에 삽입됩니다. 인자의 형을 확인하고, *message*와 *module* 정규식을 컴파일한 후 경고 필터 목록에 튜플로 삽입합니다. 둘 다 특정 경고와 일치하면, 목록 앞쪽에 더 가까운 항목이 목록의 뒷부분에 있는 항목보다 우선합니다. 생략된 인자의 기본값은 모든 것과 일치하는 값입니다.

**warnings.simplefilter(*action*, *category=Warning*, *lineno=0*, *append=False*)**
  [경고 필터 명세](#warning-filter) 목록에 간단한 항목을 삽입합니다. 함수 매개 변수의 의미는 [`filterwarnings()`](#warnings.filterwarnings "warnings.filterwarnings")와 같지만, 범주와 줄 번호가 일치하는 한 삽입 된 필터가 항상 모든 모듈의 메시지와 일치하기 때문에 정규식이 필요하지 않습니다.

**warnings.resetwarnings()**
  경고 필터를 재설정합니다. 이는 [`-W`](../using/cmdline.md#cmdoption-W) 명령 줄 옵션과 [`simplefilter()`](#warnings.simplefilter "warnings.simplefilter")에 대한 호출을 포함하여 [`filterwarnings()`](#warnings.filterwarnings "warnings.filterwarnings")에 대한 모든 이전 호출의 영향을 되돌립니다.

**@warnings.deprecated(*message*, */*, *, *category=DeprecationWarning*, *stacklevel=1*)**
  클래스, 함수 또는 오버로드가 폐지되었음을 나타내는 데코레이터.

  이 데코레이터를 객체에 적용하면, 실행 시간에 그 객체가 사용될 때 폐지 경고가 방출될 수 있습니다. [정적 형 검사기](../glossary.md#term-static-type-checker)도 폐지된 객체의 사용에 대해 진단을 생성합니다.

  사용법:

  ```python
  from warnings import deprecated
  from typing import overload

  @deprecated("Use B instead")
  class A:
      pass

  @deprecated("Use g instead")
  def f():
      pass

  @overload
  @deprecated("int support is deprecated")
  def g(x: int) -> int: ...
  @overload
  def g(x: str) -> int: ...
  ```

  실행 시간에 폐지된 객체를 사용하면 *category*로 지정된 경고가 방출됩니다. 함수의 경우, 호출할 때 발생합니다; 클래스의 경우, 인스턴스를 만들 때와 서브 클래스를 만들 때 발생합니다. *category*가 `None`이면, 실행 시간에 경고가 방출되지 않습니다. *stacklevel*은 경고가 방출되는 위치를 결정합니다. `1`(기본값)이면, 폐지된 객체의 직접 호출자에서 경고가 방출됩니다; 더 높으면, 스택의 더 위쪽에서 방출됩니다. 정적 형 검사기의 동작은 *category*와 *stacklevel* 인자의 영향을 받지 않습니다.

  데코레이터에 전달된 폐지 메시지는 데코레이트 된 객체의 `__deprecated__` 어트리뷰트에 저장됩니다. 오버로드에 적용하는 경우, [`typing.get_overloads()`](typing.md#typing.get_overloads "typing.get_overloads")가 반환하는 오버로드에 어트리뷰트가 존재하려면 데코레이터가 [`@overload`](typing.md#typing.overload "typing.overload") 데코레이터 뒤에 있어야 합니다.

  버전 3.13에 추가: [**PEP 702**](https://peps.python.org/pep-0702/)를 참조하세요.

## 사용 가능한 컨텍스트 관리자

**class warnings.catch_warnings(*, *record=False*, *module=None*, *action=None*, *category=Warning*, *lineno=0*, *append=False*)**
  경고 필터와 [`showwarning()`](#warnings.showwarning "warnings.showwarning") 함수를 복사하고, 종료할 때 복원하는 컨텍스트 관리자. *record* 인자가 [`False`](../builtins/constants.md#False "False")(기본값)이면 컨텍스트 관리자는 진입할 때 [`None`](../builtins/constants.md#None "None")을 반환합니다. *record*가 [`True`](../builtins/constants.md#True "True")이면, 사용자 정의 `showwarning()` 함수가 보는 것과 같은 객체들로 점진적으로 채워지는 리스트가 반환됩니다 (이 함수는 `sys.stderr`로의 출력도 억제합니다). 리스트의 각 객체는 다음 어트리뷰트를 가짐이 보장됩니다:

  > - `message`: 경고 메시지 ([`Warning`](../builtins/exceptions.md#Warning "Warning")의 인스턴스)
  > - `category`: 경고 범주 ([`Warning`](../builtins/exceptions.md#Warning "Warning")의 서브 클래스)
  > - `filename`: 경고가 발생한 파일 이름 ([`str`](../builtins/stdtypes.md#str "str"))
  > - `lineno`: 파일의 줄 번호 ([`int`](../builtins/functions.md#int "int"))
  > - `file`: 출력에 사용되는 파일 객체(있다면), 또는 `None`
  > - `line`: 소스 코드의 줄(사용할 수 있다면), 또는 `None`
  > - `source`: 경고를 생성한 원래 객체(사용할 수 있다면), 또는 `None`
  > - `module`: 경고가 발생한 모듈 이름 ([`str`](../builtins/stdtypes.md#str "str")), 또는 `None`

  버전 3.6에서 변경: `source` 어트리뷰트가 추가되었습니다.

  버전 3.15에서 변경: `module` 어트리뷰트가 추가되었습니다.

  이러한 객체의 형은 지정되어 있지 않으며 변경될 수 있습니다; 이 어트리뷰트들이 있다는 것만 보장됩니다.

  *module* 인자는 `warnings`를 임포트 할 때 반환되는 모듈 대신 사용될, 그 필터가 보호될 모듈을 받습니다. 이 인자는 주로 `warnings` 모듈 자체를 테스트하기 위해 존재합니다.

  *action* 인자가 `None`이 아니면, 컨텍스트에 진입하자마자 호출된 것처럼 나머지 인자들이 [`simplefilter()`](#warnings.simplefilter "warnings.simplefilter")에 전달됩니다.

  *category*와 *lineno* 매개변수의 의미는 [경고 필터](#warning-filter)를 참조하세요.

  참고

  다중 스레드나 비동기 함수를 사용하는 프로그램에서 [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자를 사용할 때의 동시성 안전성에 대한 자세한 내용은 [컨텍스트 관리자의 동시성 안전](#warning-concurrent-safe)를 참조하세요.

  버전 3.11에서 변경: *action*, *category*, *lineno* 및 *append* 매개변수가 추가되었습니다.

## 컨텍스트 관리자의 동시성 안전

[`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자의 동작은 [`sys.flags.context_aware_warnings`](sys.md#sys.flags.context_aware_warnings "sys.flags.context_aware_warnings") 플래그에 따라 다릅니다. 플래그가 참이면, 컨텍스트 관리자는 동시성 안전한 방식으로 동작하고 그렇지 않으면 그렇지 않습니다. 동시성 안전하다는 것은 스레드 안전하면서 [asyncio 코루틴](asyncio-task.md#coroutine)과 태스크 안에서 사용하기에도 안전하다는 뜻입니다. 스레드 안전하다는 것은 다중 스레드 프로그램에서 동작이 예측 가능하다는 뜻입니다. 플래그의 기본값은 자유 스레드 빌드에서는 참이고 그 외에는 거짓입니다.

[`context_aware_warnings`](sys.md#sys.flags.context_aware_warnings "sys.flags.context_aware_warnings") 플래그가 거짓이면, [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings")는 `warnings` 모듈의 전역 어트리뷰트를 수정합니다. 이는 (다중 스레드를 사용하거나 asyncio 코루틴을 사용하는) 동시성 프로그램 안에서 사용하면 안전하지 않습니다. 예를 들어, 두 개 이상의 스레드가 동시에 `catch_warnings` 클래스를 사용하면, 동작이 정의되지 않습니다.

플래그가 참이면, [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings")는 전역 어트리뷰트를 수정하지 않고 대신 [`ContextVar`](contextvars.md#contextvars.ContextVar "contextvars.ContextVar")를 사용하여 새로 설정된 경고 필터링 상태를 저장합니다. 컨텍스트 변수는 스레드 로컬 저장소를 제공하며 `catch_warnings`의 사용을 스레드 안전하게 만듭니다.

컨텍스트 처리기의 *record* 매개변수도 플래그의 값에 따라 다르게 동작합니다. *record*가 참이고 플래그가 거짓이면, 컨텍스트 관리자는 모듈의 [`showwarning()`](#warnings.showwarning "warnings.showwarning") 함수를 교체했다가 나중에 복원하는 방식으로 작동합니다. 이는 동시성 안전하지 않습니다.

*record*가 참이고 플래그가 참이면, [`showwarning()`](#warnings.showwarning "warnings.showwarning") 함수는 교체되지 않습니다. 대신, 기록 상태는 컨텍스트 변수의 내부 속성으로 표시됩니다. 이 경우, 컨텍스트 처리기를 종료할 때 `showwarning()` 함수는 복원되지 않습니다.

[`context_aware_warnings`](sys.md#sys.flags.context_aware_warnings "sys.flags.context_aware_warnings") 플래그는 [`-X context_aware_warnings`](../using/cmdline.md#cmdoption-X) 명령 줄 옵션이나 [`PYTHON_CONTEXT_AWARE_WARNINGS`](../using/cmdline.md#envvar-PYTHON_CONTEXT_AWARE_WARNINGS) 환경 변수로 설정할 수 있습니다.

> 참고
>
> warnings 모듈의 스레드 안전한 동작을 원하는 대부분의 프로그램은 [`thread_inherit_context`](sys.md#sys.flags.thread_inherit_context "sys.flags.thread_inherit_context") 플래그도 참으로 설정하고 싶을 것입니다. 이 플래그는 [`threading.Thread`](threading.md#threading.Thread "threading.Thread")로 만든 스레드가 그것을 시작하는 스레드의 컨텍스트 변수의 복사본을 가지고 시작하도록 합니다. 참이면, 한 스레드에서 [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings")로 설정한 컨텍스트가 그 스레드가 시작한 새 스레드에도 적용됩니다. 거짓이면, 새 스레드는 빈 warnings 컨텍스트 변수를 가지고 시작합니다. 이는 `catch_warnings` 컨텍스트 관리자가 설정한 필터링이 더는 활성화되지 않는다는 뜻입니다.

버전 3.14에서 변경: [`sys.flags.context_aware_warnings`](sys.md#sys.flags.context_aware_warnings "sys.flags.context_aware_warnings") 플래그와, 플래그가 참일 때 [`catch_warnings`](#warnings.catch_warnings "warnings.catch_warnings")에 컨텍스트 변수를 사용하는 것이 추가되었습니다. 이전 버전의 파이썬은 플래그가 항상 거짓으로 설정된 것처럼 동작했습니다.
