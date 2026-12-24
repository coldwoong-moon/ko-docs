<!-- 원문: https://mypy.readthedocs.io/en/stable/existing_code.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 기존 코드 베이스에서 mypy 사용하기

이 절에서는 타입 어노테이션이 거의 없거나 전혀 없는 상당한 규모의 기존 코드 베이스에서 mypy를 사용하기 시작하는 방법을 설명합니다. 초보자라면 이 절을 건너뛰어도 됩니다.

## 작게 시작하기

코드 베이스가 크다면 일부(예: 5,000~50,000줄)를 골라, *어노테이션을 추가하기 전에* 먼저 이 부분에서만 mypy가 성공적으로 실행되게 하세요. 하루 이틀이면 할 수 있을 것입니다. 어떤 형태로든 코드 베이스가 mypy를 빨리 통과할수록 이점을 빨리 얻습니다.

mypy가 요청하는 어노테이션을 넣거나, 지금은 고치고 싶지 않은 오류를 잠재우는 `# type: ignore` 주석을 추가하여 일부 mypy 오류를 고쳐야 할 가능성이 큽니다.

코드 베이스가 mypy를 통과하게 하는 몇 가지 요령을 아래의 여러 절에서 설명합니다.

## mypy를 일관되게 실행하고 퇴보 막기

코드 베이스의 모든 개발자가 같은 방식으로 mypy를 실행하게 하세요. 이를 보장하는 한 가지 방법은 mypy 호출을 담은 작은 스크립트를 코드 베이스에 추가하거나, `tox`처럼 테스트 실행에 이미 사용하는 도구에 mypy 호출을 추가하는 것입니다.

- 모두가 같은 옵션으로 mypy를 실행하게 하세요. mypy [설정 파일](config_file.md#config-file)을 코드 베이스에 체크인하는 것이 가장 쉬운 방법입니다.
- 모두가 같은 파일 집합을 타입 검사하게 하세요. 자세한 내용은 [검사할 코드 지정하기](running_mypy.md#specifying-code-to-be-checked)를 참고하세요.
- 모두가 같은 버전의 mypy로 실행하게 하세요. 예를 들어 나머지 개발 요구 사항과 함께 mypy의 버전을 고정할 수 있습니다.

특히 가능한 한 빨리 지속적 통합(CI) 시스템의 일부로 mypy를 실행하게 하는 것이 좋습니다. 그러면 새로운 타입 오류가 코드 베이스에 들어오는 것을 막을 수 있습니다.

간단한 CI 스크립트는 다음과 같은 모습일 수 있습니다.

```text
python3 -m pip install mypy==1.8
# Run your standardised mypy invocation, e.g.
mypy my_project
# This could also look like `scripts/run_mypy.sh`, `tox run -e mypy`, `make mypy`, etc
```

## 특정 모듈의 오류 무시하기

기본적으로 mypy는 코드의 임포트를 따라가며 모든 것을 검사하려고 합니다. 따라서 mypy에 파일을 몇 개만 넘겨도 임포트된 파일을 많이 처리할 수 있습니다. 그 결과 지금 당장은 다루고 싶지 않은 오류가 많이 생길 수 있습니다.

이를 처리하는 한 가지 방법은 아직 타입 검사할 준비가 되지 않은 모듈의 오류를 무시하는 것입니다. 이때 [`ignore_errors`](config_file.md#confval-ignore_errors) 옵션이 유용합니다. 예를 들어 `package_to_fix_later`에서 나오는 오류를 아직 다룰 준비가 되지 않았다면 다음과 같이 합니다.

```text
[mypy-package_to_fix_later.*]
ignore_errors = True
```

전역 설정 절에 `ignore_errors = True`를 설정하고, 타입 검사할 준비가 된 모듈에만 `ignore_errors = False`로 오류 보고를 활성화하여 반대로 할 수도 있습니다.

mypy 설정 파일이 허용하는 모듈별 설정은 대단히 유용할 수 있습니다. 많은 설정 옵션을 특정 모듈에서만 활성화하거나 비활성화할 수 있습니다. 특히 여러 오류 코드를 모듈별로 활성화하거나 비활성화할 수도 있습니다. [오류 코드](error_codes.md#error-codes)를 참고하세요.

## 임포트 관련 오류 고치기

흔히 마주치는 오류 유형 하나는, 찾을 수 없거나 타입이 없거나 스텁 파일이 없는 모듈에 대한 mypy 오류입니다.

```text
core/config.py:7: error: Cannot find implementation or library stub for module named 'frobnicate'
core/model.py:9: error: Cannot find implementation or library stub for module named 'acme'
...
```

이런 오류는 `mypy`를 실행하는 환경에 관련 패키지나 스텁 라이브러리를 설치하면 해결되기도 합니다.

이 오류들과 이를 고치는 방법에 대한 전체 레퍼런스는 [누락된 임포트](running_mypy.md#fix-missing-imports)를 참고하세요.

타입이 없는 특정 모듈을 임포트할 때 나오는 모든 오류를 억제하고 싶을 때가 있을 것입니다. 그 모듈을 한두 곳에서만 임포트한다면 `# type: ignore` 주석을 사용할 수 있습니다. 예를 들어 다음은 스텁이 없는 서드 파티 모듈 `frobnicate`에 대한 오류를 `# type: ignore`로 무시합니다.

```python
import frobnicate  # type: ignore
...
frobnicate.initialize()  # OK (but not checked)
```

그러나 그 모듈을 여러 곳에서 임포트한다면 이 방법은 번거로워집니다. 이 경우에는 [설정 파일](config_file.md#config-file)을 사용하는 것을 권장합니다. 예를 들어 코드 베이스 전체에서 `frobnicate`와 `acme` 임포트에 대한 오류를 비활성화하려면 다음과 같은 설정을 사용하세요.

```text
[mypy-frobnicate.*]
ignore_missing_imports = True

[mypy-acme.*]
ignore_missing_imports = True
```

오류가 아주 많이 나온다면, 예를 들어 [`--disable-error-code=import-untyped`](command_line.md#cmdoption-mypy-ignore-missing-imports)를 설정하거나 [`ignore_missing_imports`](config_file.md#confval-ignore_missing_imports)를 전역에서 true로 설정하여 누락된 임포트에 대한 모든 오류를 무시하고 싶을 수 있습니다. 이렇게 하면 나중에 오류가 가려질 수 있으므로 가능하면 피하는 것을 권장합니다.

마지막으로, mypy는 특정 임포트를 따라가는 동작을 세밀하게 제어할 수 있게 해 줍니다. 이를 다루다가 자기도 모르게 문제를 만들기가 매우 쉬우므로 최후의 수단으로만 사용해야 합니다. 자세한 내용은 [여기](running_mypy.md#follow-imports)를 참고하세요.

## 널리 임포트되는 모듈부터 어노테이션하기

대부분의 프로젝트에는 유틸리티나 모델 클래스처럼 널리 임포트되는 모듈이 있습니다. 이런 모듈에는 꽤 일찍 어노테이션을 추가하는 것이 좋습니다. 그러면 이 모듈을 사용하는 코드를 더 효과적으로 타입 검사할 수 있기 때문입니다.

Mypy는 점진적 타이핑, 즉 원하는 속도로 어노테이션을 추가하는 방식을 지원하도록 설계되었으므로, 이런 모듈 중 일부를 어노테이션 없이 두어도 괜찮습니다. 어노테이션을 많이 추가할수록 mypy가 더 유용해지지만, 조금만 추가해도 도움이 됩니다.

## 작업하면서 어노테이션 작성하기

코드 스타일 규칙에 다음과 같은 내용을 추가하는 것을 고려하세요.

1. 개발자는 모든 새 코드에 어노테이션을 추가해야 합니다.
2. 기존 코드를 수정할 때도 어노테이션을 작성하기를 권장합니다.

이렇게 하면 큰 노력 없이 코드 베이스의 어노테이션 비율을 점차 높일 수 있습니다.

## 레거시 코드의 어노테이션 자동화

간단한 정적 분석이나 런타임에 수집한 타입 프로파일을 바탕으로 어노테이션 초안을 자동으로 추가하는 도구가 있습니다. 이런 도구로는 [MonkeyType](index.md "(monkeytype에서)"), [autotyping](https://github.com/JelleZijlstra/autotyping), [PyAnnotate](https://github.com/dropbox/pyannotate) 가 있습니다.

간단한 접근법은 테스트 실행에서 타입을 수집하는 것입니다. 테스트 커버리지가 좋고 테스트가 아주 느리지 않다면 잘 작동할 수 있습니다.

또 다른 접근법은 프로덕션 네트워크 요청 중 무작위로 고른 작은 비율에 대해 타입 수집을 활성화하는 것입니다. 타입 수집이 서비스의 안정성이나 성능에 영향을 줄 수 있으므로 당연히 더 주의해야 합니다.

## 더 엄격한 옵션 도입하기

Mypy는 설정의 폭이 매우 넓습니다. 정적 타이핑을 시작했다면, 더 많은 버그를 잡기 위해 mypy가 제공하는 여러 엄격성 옵션을 살펴보고 싶을 것입니다. 예를 들어 [`disallow_untyped_defs`](config_file.md#confval-disallow_untyped_defs)를 사용하여 특정 모듈의 모든 함수에 어노테이션을 요구하면, 타입 검사되지 않을 코드가 실수로 들어오는 것을 막을 수 있습니다. 자세한 내용은 [mypy 설정 파일](config_file.md#config-file)을 참고하세요.

코드 베이스가 `mypy --strict`를 통과하게 하는 것은 훌륭한 목표입니다. 그러면 어딘가에서 명시적으로 우회하지 않는 한(예: `# type: ignore` 주석) 타입 관련 오류가 발생하지 않는다는 것이 기본적으로 보장됩니다.

다음 설정은 `--strict`와 동등합니다(mypy 1.0 기준).

```text
# Start off with these
warn_unused_configs = True
warn_redundant_casts = True
warn_unused_ignores = True

# Getting this passing should be easy
strict_equality = True

# Strongly recommend enabling this one as soon as you can
check_untyped_defs = True

# These shouldn't be too much additional work, but may be tricky to
# get passing if you use a lot of untyped libraries
disallow_subclassing_any = True
disallow_untyped_decorators = True
disallow_any_generics = True

# These next few are various gradations of forcing use of type annotations
disallow_untyped_calls = True
disallow_incomplete_defs = True
disallow_untyped_defs = True

# This one isn't too hard to get passing, but return on investment is lower
no_implicit_reexport = True

# This one can be tricky to get passing if you use a lot of untyped libraries
warn_return_any = True

# This one is a catch-all flag for the rest of strict checks that are technically
# correct but may not be practical
extra_checks = True
```

`--strict`로 시작하여 일부를 빼는 방법도 있습니다. 예를 들면 다음과 같습니다.

```text
strict = True
warn_return_any = False
```

이 옵션 중 다수는 모듈별로 활성화할 수 있다는 점을 기억하세요. 예를 들어 어노테이션을 완료한 모듈에 `disallow_untyped_defs`를 활성화하면, 어노테이션 없는 새 코드가 추가되는 것을 막을 수 있습니다.

그리고 원한다면 `--strict`에서 멈출 필요도 없습니다. Mypy에는 `--strict`에 포함되지 않지만 유용할 수 있는 추가 검사가 있습니다. 전체 [mypy 명령줄](command_line.md#command-line) 레퍼런스와 [선택적 검사를 위한 오류 코드](error_code_list2.md#error-codes-optional)을 참고하세요.

## mypy 실행 속도 높이기

[mypy 데몬](mypy_daemon.md#mypy-daemon)을 사용하면 훨씬 빠르게 증분 mypy 실행을 할 수 있습니다. 프로젝트가 클수록 더 유용합니다. 프로젝트의 코드가 대략 100,000줄 이상이라면 속도를 더 높이기 위해 [원격 캐싱](additional_features.md#remote-cache)도 설정하는 것이 좋습니다.
