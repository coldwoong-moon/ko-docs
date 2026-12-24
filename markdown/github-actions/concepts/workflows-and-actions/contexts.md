<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/contexts | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컨텍스트

GitHub Actions의 컨텍스트를 알아봅니다.

## 컨텍스트 소개

컨텍스트는 워크플로 실행, 변수, 러너 환경, 작업, 단계에 대한 정보에 접근하는 방법입니다. 각 컨텍스트는 프로퍼티를 담은 객체이며, 프로퍼티는 문자열이거나 다른 객체일 수 있습니다.

컨텍스트, 객체, 프로퍼티는 워크플로 실행 조건에 따라 크게 달라집니다. 예를 들어 `matrix` 컨텍스트는 [매트릭스](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategymatrix)에 있는 작업에만 채워집니다.

컨텍스트에는 표현식 구문으로 접근할 수 있습니다. 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../reference/workflows-and-actions/expressions.md)를 참고하세요.

`${{ <context> }}`

!!! warning "Warning"

    워크플로와 액션을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 자신의 악성 콘텐츠를 삽입할 수 있으므로 특정 컨텍스트는 신뢰할 수 없는 입력으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

## 컨텍스트를 사용할 시점 결정하기

GitHub Actions에는 *컨텍스트*라고 하는 변수 모음과, 이와 비슷한 *기본 변수*라는 변수 모음이 있습니다. 이 변수들은 워크플로의 서로 다른 시점에 사용하도록 만들어졌습니다.

- **기본 환경 변수:** 이 환경 변수는 작업을 실행하는 러너에만 존재합니다. 자세한 내용은 [변수 레퍼런스](../../reference/workflows-and-actions/variables.md#default-environment-variables)를 참고하세요.
- **컨텍스트:** *기본 변수*를 사용할 수 없는 시점을 포함해 워크플로의 어느 시점에서나 대부분의 컨텍스트를 사용할 수 있습니다. 예를 들어 컨텍스트를 표현식과 함께 사용하면 작업이 실행을 위해 러너로 전달되기 전에 초기 처리를 수행할 수 있습니다. 따라서 조건부 `if` 키워드와 컨텍스트를 함께 사용해 단계를 실행할지 결정할 수 있습니다. 작업이 실행되는 동안에는 작업을 실행하는 러너에서 `runner.os` 같은 컨텍스트 변수를 가져올 수도 있습니다. 워크플로 안에서 여러 컨텍스트를 사용할 수 있는 위치에 대한 자세한 내용은 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md#context-availability)를 참고하세요.

다음 예제는 이러한 여러 종류의 변수를 한 작업에서 함께 사용하는 방법을 보여 줍니다.

```yaml
name: CI
on: push
jobs:
  prod-check:
    if: ${{ github.ref == 'refs/heads/main' }}
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying to production server on branch $GITHUB_REF"
```

이 예제에서 `if` 문은 [`github.ref`](../../reference/workflows-and-actions/contexts.md#github-context) 컨텍스트를 확인해 현재 브랜치 이름을 알아냅니다. 이름이 `refs/heads/main`이면 이어지는 단계가 실행됩니다. `if` 확인은 GitHub Actions가 처리하며, 결과가 `true`일 때만 작업이 러너로 전송됩니다. 작업이 러너로 전송되면 단계가 실행되고 러너의 [`$GITHUB_REF`](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md) 변수를 참조합니다.
