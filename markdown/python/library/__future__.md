<!-- 원문: https://docs.python.org/3.15/library/__future__.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `__future__` — 퓨처 문 정의

**소스 코드:** [Lib/__future__.py](https://github.com/python/cpython/tree/3.15/Lib/__future__.py)

---

`from __future__ import feature` 형식의 임포트를 [퓨처 문](../reference/simple_stmts.md#future)이라고 합니다. 이것은 파이썬 컴파일러가 특별히 처리하여, 기능이 표준이 되는 릴리스 이전에 퓨처 문을 포함하는 모듈에서 새로운 파이썬 기능을 사용할 수 있게 합니다.

파이썬 컴파일러가 이러한 퓨처 문에 추가적인 특별한 의미를 부여하지만, 여전히 다른 임포트 문처럼 실행되며, `__future__`는 실제로 존재하고 임포트 시스템이 다른 파이썬 모듈과 같은 방식으로 처리합니다. 이 설계는 세 가지 목적을 수행합니다:

- 임포트 문을 분석하고 임포트하는 모듈을 발견하리라고 기대하는 기존 도구가 혼동하지 않게 하려고.
- 호환되지 않는 변경이 언제 도입되었는지, 그리고 언제 필수가 될 것인지 또는 되었는지를 문서화합니다. 이것은 실행 가능한 문서의 한 형태이며, `__future__`를 임포트 하고 그 내용을 살펴봄으로써 프로그래밍 방식으로 검사할 수 있습니다.
- 파이썬 2.1 이전 릴리스에서 실행되는 [퓨처 문](../reference/simple_stmts.md#future)이 적어도 런타임 예외를 산출하도록 합니다 (2.1 이전에는 그 이름의 모듈이 없었기 때문에, `__future__`의 임포트가 실패합니다).

## 모듈 내용

`__future__`에서 기능 설명은 절대 삭제되지 않습니다. 파이썬 2.1에서 도입된 이후로 다음 기능들이 이 메커니즘을 사용하여 언어에 도입되었습니다:

| 기능 | 선택적 버전 | 필수적 버전 | 효과 |
| --- | --- | --- | --- |
| **__future__.nested_scopes** | 2.1.0b1 | 2.2 | [**PEP 227**](https://peps.python.org/pep-0227/): *정적으로 중첩된 스코프* |
| **__future__.generators** | 2.2.0a1 | 2.3 | [**PEP 255**](https://peps.python.org/pep-0255/): *단순 제너레이터* |
| **__future__.division** | 2.2.0a2 | 3.0 | [**PEP 238**](https://peps.python.org/pep-0238/): *나누기 연산자 변경* |
| **__future__.absolute_import** | 2.5.0a1 | 3.0 | [**PEP 328**](https://peps.python.org/pep-0328/): *임포트: 복수 줄 및 절대/상대* |
| **__future__.with_statement** | 2.5.0a1 | 2.6 | [**PEP 343**](https://peps.python.org/pep-0343/): *“with” 문* |
| **__future__.print_function** | 2.6.0a2 | 3.0 | [**PEP 3105**](https://peps.python.org/pep-3105/): *print를 함수로 만들기* |
| **__future__.unicode_literals** | 2.6.0a2 | 3.0 | [**PEP 3112**](https://peps.python.org/pep-3112/): *파이썬 3000의 바이트열 리터럴* |
| **__future__.generator_stop** | 3.5.0b1 | 3.7 | [**PEP 479**](https://peps.python.org/pep-0479/): *제너레이터 내부의 StopIteration 처리* |
| **__future__.annotations** | 3.7.0b1 | 결코 필수가 되지 않음 [[1]](#id2) | [**PEP 563**](https://peps.python.org/pep-0563/): *어노테이션 평가의 연기*, [**PEP 649**](https://peps.python.org/pep-0649/): *디스크립터를 사용한 어노테이션의 지연된 평가* |

**class __future__._Feature**
  `__future__.py` 의 각 문장은 다음과 같은 형식입니다:

  ```python
  FeatureName = _Feature(OptionalRelease, MandatoryRelease,
                         CompilerFlag)
  ```

  보통, *OptionalRelease* 는 *MandatoryRelease* 보다 작으며, 둘 다 [`sys.version_info`](sys.md#sys.version_info "sys.version_info")와 같은 형태의 5-튜플입니다:

  ```python
  (PY_MAJOR_VERSION, # the 2 in 2.1.0a3; an int
   PY_MINOR_VERSION, # the 1; an int
   PY_MICRO_VERSION, # the 0; an int
   PY_RELEASE_LEVEL, # "alpha", "beta", "candidate" or "final"; string
   PY_RELEASE_SERIAL # the 3; an int
  )
  ```

**_Feature.getOptionalRelease()**
  *OptionalRelease* 는 해당 기능이 승인된 첫 번째 배포를 기록합니다.

**_Feature.getMandatoryRelease()**
  *MandatoryRelease* 가 아직 배포되지 않은 경우, *MandatoryRelease* 는 해당 기능이 언어 일부가 될 배포를 예측합니다.

  그렇지 않으면 *MandatoryRelease* 는 기능이 언어 일부가 된 때를 기록합니다; 그 배포와 그 이후의 배포에서, 모듈이 해당 기능을 사용하기 위해 더 퓨처 문을 요구하지 않지만, 그러한 임포트는 계속 사용할 수 있습니다.

  *MandatoryRelease* 는 `None` 일 수도 있습니다. 이는 계획된 기능이 삭제되었거나 아직 결정되지 않았음을 의미합니다.

**_Feature.compiler_flag**
  *CompilerFlag* 은 동적으로 컴파일되는 코드에서 해당 기능을 활성화하기 위해, 내장 함수 [`compile()`](../builtins/functions.md#compile "compile") 의 네 번째 인자로 전달되어야 하는 (비트 필드) 플래그입니다. 이 플래그는 [`_Feature`](#future__._Feature "__future__._Feature") 인스턴스의 [`_Feature.compiler_flag`](#future__._Feature.compiler_flag "__future__._Feature.compiler_flag") 어트리뷰트에 저장됩니다.

[[1](#id1)]

`from __future__ import annotations`는 이전에 파이썬 3.10에서 필수가 될 예정이었지만, 이 변경은 연기되었고 결국 취소되었습니다. 이 기능은 결국 폐지되고 제거될 것입니다. [**PEP 649**](https://peps.python.org/pep-0649/)와 [**PEP 749**](https://peps.python.org/pep-0749/)를 참조하세요.

더 보기

**[퓨처 문](../reference/simple_stmts.md#future)**
  컴파일러가 퓨처 임포트를 처리하는 방법.

**[PEP 236](https://peps.python.org/pep-0236/) - 백 투 더 __future__**
  __future__ 메커니즘에 대한 최초의 제안.
