<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/expressions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 표현식

워크플로와 액션에서 표현식을 평가할 수 있습니다.

## 표현식 소개

표현식을 사용해 워크플로 파일에서 환경 변수를 프로그래밍 방식으로 설정하고 컨텍스트에 접근할 수 있습니다. 표현식은 리터럴 값, 컨텍스트 참조, 함수의 어떤 조합이든 될 수 있습니다. 리터럴, 컨텍스트 참조, 함수는 연산자로 결합할 수 있습니다. 컨텍스트에 대한 자세한 내용은 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md)를 참고하세요.

표현식은 흔히 워크플로 파일에서 조건부 `if` 키워드와 함께 사용해 단계를 실행할지 결정합니다. `if` 조건이 `true`이면 단계가 실행됩니다.

GitHub가 표현식을 문자열로 취급하지 않고 평가하게 하려면 특정 구문을 사용해야 합니다.

`${{ <expression> }}`

!!! note "Note"

    이 규칙의 예외는 `if` 절에서 표현식을 사용하는 경우로, 이때는 보통 `${{`와 `}}`를 생략할 수 있습니다. `if` 조건에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idif)을 참고하세요.

!!! warning "Warning"

    워크플로와 액션을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 자신의 악성 콘텐츠를 삽입할 수 있으므로 특정 컨텍스트는 신뢰할 수 없는 입력으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

### 환경 변수를 설정하는 예제

```yaml
env:
  MY_ENV_VAR: ${{ <expression> }}
```

## 더 읽을거리

워크플로와 액션에서 사용할 수 있는 표현식에 대한 기술 레퍼런스는 [워크플로와 액션에서 표현식 평가하기](../../reference/workflows-and-actions/expressions.md)를 참고하세요.
