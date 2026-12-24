<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로에서 작업의 변형 실행하기

매트릭스를 만들어 각 작업의 변형을 정의합니다.

## 매트릭스 전략 소개

매트릭스 전략을 사용하면 단일 작업 정의에서 변수를 사용해, 변수 조합을 기반으로 하는 여러 작업 실행을 자동으로 만들 수 있습니다. 예를 들어 매트릭스 전략을 사용해 언어의 여러 버전이나 여러 운영 체제에서 코드를 테스트할 수 있습니다.

## 워크플로 작업에 매트릭스 전략 추가하기

`jobs.<job_id>.strategy.matrix`를 사용해 서로 다른 작업 구성의 매트릭스를 정의합니다. 매트릭스 안에서 하나 이상의 변수와 그 뒤에 값의 배열을 정의합니다. 예를 들어 다음 매트릭스에는 값이 `[10, 12, 14]`인 `version`이라는 변수와 값이 `[ubuntu-latest, windows-latest]`인 `os`라는 변수가 있습니다.

```yaml
jobs:
  example_matrix:
    strategy:
      matrix:
        version: [10, 12, 14]
        os: [ubuntu-latest, windows-latest]
```

가능한 변수 조합마다 작업이 하나씩 실행됩니다. 이 예제에서 워크플로는 `os`와 `version` 변수의 조합마다 하나씩, 모두 여섯 개의 작업을 실행합니다.

위 매트릭스는 다음 순서로 작업을 만듭니다.

- `{version: 10, os: ubuntu-latest}`
- `{version: 10, os: windows-latest}`
- `{version: 12, os: ubuntu-latest}`
- `{version: 12, os: windows-latest}`
- `{version: 14, os: ubuntu-latest}`
- `{version: 14, os: windows-latest}`

레퍼런스 정보와 예제는 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategymatrix)을 참고하세요.

## 컨텍스트를 사용해 매트릭스 만들기

워크플로 실행, 변수, 러너 환경, 작업, 단계에 대한 정보로 매트릭스를 만들려면 `${{ <context> }}` 표현식 구문을 사용해 컨텍스트에 접근합니다. 컨텍스트에 대한 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md)를 참고하세요.

예를 들어 다음 워크플로는 `repository_dispatch` 이벤트로 트리거되고 이벤트 페이로드의 정보를 사용해 매트릭스를 만듭니다. 아래와 같은 페이로드로 리포지토리 디스패치 이벤트가 만들어지면, 매트릭스의 `version` 변수 값은 `[12, 14, 16]`이 됩니다. `repository_dispatch` 트리거에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md#repository_dispatch)를 참고하세요.

```json
{
  "event_type": "test",
  "client_payload": {
    "versions": [12, 14, 16]
  }
}
```

```yaml
on:
  repository_dispatch:
    types:
      - test

jobs:
  example_matrix:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        version: ${{ github.event.client_payload.versions }}
    steps:
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.version }}
```

## 매트릭스 구성 확장하거나 추가하기

기존 매트릭스 구성을 확장하거나 새 구성을 추가하려면 `jobs.<job_id>.strategy.matrix.include`를 사용합니다. `include`의 값은 객체의 목록입니다.

예를 들어 다음 매트릭스를 살펴보세요.

```yaml
strategy:
  matrix:
    fruit: [apple, pear]
    animal: [cat, dog]
    include:
      - color: green
      - color: pink
        animal: cat
      - fruit: apple
        shape: circle
      - fruit: banana
      - fruit: banana
        animal: cat
```

이 매트릭스는 다음 조합으로 여섯 개의 작업을 만듭니다.

- `{fruit: apple, animal: cat, color: pink, shape: circle}`
- `{fruit: apple, animal: dog, color: green, shape: circle}`
- `{fruit: pear, animal: cat, color: pink}`
- `{fruit: pear, animal: dog, color: green}`
- `{fruit: banana}`
- `{fruit: banana, animal: cat}`

각 `include` 항목은 다음과 같이 적용되었습니다.

- `{color: green}`은 원래 조합의 어떤 부분도 덮어쓰지 않고 추가할 수 있으므로 원래의 모든 매트릭스 조합에 추가됩니다.
- `{color: pink, animal: cat}`은 `animal: cat`이 들어 있는 원래 매트릭스 조합에만 `color:pink`를 추가합니다. 이는 앞의 `include` 항목이 추가한 `color: green`을 덮어씁니다.
- `{fruit: apple, shape: circle}`은 `fruit: apple`이 들어 있는 원래 매트릭스 조합에만 `shape: circle`을 추가합니다.
- `{fruit: banana}`는 값을 덮어쓰지 않고는 원래 매트릭스 조합 어디에도 추가할 수 없으므로 추가적인 매트릭스 조합으로 추가됩니다.
- `{fruit: banana, animal: cat}`은 값을 덮어쓰지 않고는 원래 매트릭스 조합 어디에도 추가할 수 없으므로 추가적인 매트릭스 조합으로 추가됩니다. `{fruit: banana}` 매트릭스 조합은 원래 매트릭스 조합이 아니므로 그 조합에는 추가되지 않습니다.

레퍼런스와 예제 구성은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategymatrixinclude)을 참고하세요.

## 매트릭스 구성 제외하기

매트릭스에 정의된 특정 구성을 제거하려면 `jobs.<job_id>.strategy.matrix.exclude`를 사용합니다.

예를 들어 다음 워크플로는 아홉 개의 작업을 실행합니다. 12개 구성마다 하나씩인 작업에서, `{os: macos-latest, version: 12, environment: production}`과 일치해 제외된 작업 하나와 `{os: windows-latest, version: 16}`과 일치해 제외된 작업 두 개를 뺀 것입니다.

```yaml
strategy:
  matrix:
    os: [macos-latest, windows-latest]
    version: [12, 14, 16]
    environment: [staging, production]
    exclude:
      - os: macos-latest
        version: 12
        environment: production
      - os: windows-latest
        version: 16
runs-on: ${{ matrix.os }}
```

레퍼런스 정보는 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategymatrixexclude)을 참고하세요.

## 출력을 사용해 두 개의 매트릭스 정의하기

한 작업의 출력을 사용해 여러 작업의 매트릭스를 정의할 수 있습니다.

예를 들어 다음 워크플로는 한 작업에서 값의 매트릭스를 정의하고, 두 번째 작업에서 그 매트릭스를 사용해 아티팩트를 생성한 다음, 세 번째 작업에서 그 아티팩트를 사용하는 방법을 보여 줍니다. 각 아티팩트는 매트릭스의 값과 연관됩니다.

```yaml
name: shared matrix
on:
  push:
  workflow_dispatch:

jobs:
  define-matrix:
    runs-on: ubuntu-latest

    outputs:
      colors: ${{ steps.colors.outputs.colors }}

    steps:
      - name: Define Colors
        id: colors
        run: |
          echo 'colors=["red", "green", "blue"]' >> "$GITHUB_OUTPUT"

  produce-artifacts:
    runs-on: ubuntu-latest
    needs: define-matrix
    strategy:
      matrix:
        color: ${{ fromJSON(needs.define-matrix.outputs.colors) }}

    steps:
      - name: Define Color
        env:
          color: ${{ matrix.color }}
        run: |
          echo "$color" > color
      - name: Produce Artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${{ matrix.color }}
          path: color

  consume-artifacts:
    runs-on: ubuntu-latest
    needs:
    - define-matrix
    - produce-artifacts
    strategy:
      matrix:
        color: ${{ fromJSON(needs.define-matrix.outputs.colors) }}

    steps:
    - name: Retrieve Artifact
      uses: actions/download-artifact@v5
      with:
        name: ${{ matrix.color }}

    - name: Report Color
      run: |
        cat color
```

## 실패 처리하기

작업 실패를 처리하는 방식을 제어하려면 `jobs.<job_id>.strategy.fail-fast`와 `jobs.<job_id>.continue-on-error`를 사용합니다.

`jobs.<job_id>.strategy.fail-fast`와 `jobs.<job_id>.continue-on-error`를 함께 사용할 수 있습니다. 예를 들어 다음 워크플로는 네 개의 작업을 시작합니다. 각 작업의 `continue-on-error`는 `matrix.experimental`의 값으로 결정됩니다. `continue-on-error: false`인 작업 중 하나라도 실패하면 진행 중이거나 대기 중인 모든 작업이 취소됩니다. `continue-on-error: true`인 작업이 실패하면 다른 작업은 영향을 받지 않습니다.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    continue-on-error: ${{ matrix.experimental }}
    strategy:
      fail-fast: true
      matrix:
        version: [6, 7, 8]
        experimental: [false]
        include:
          - version: 9
            experimental: true
```

레퍼런스 정보는 [`jobs.<job_id>.strategy.fail-fast`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategyfail-fast)와 [`jobs.<job_id>.continue-on-error`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idcontinue-on-error)를 참고하세요.

## 최대 동시 작업 수 정의하기

`matrix` 작업 전략을 사용할 때 동시에 실행할 수 있는 최대 작업 수를 설정하려면 `jobs.<job_id>.strategy.max-parallel`을 사용합니다.

예를 들어 다음 워크플로는 여섯 개의 작업을 한꺼번에 실행할 수 있는 러너가 있더라도 한 번에 최대 두 개의 작업만 실행합니다.

```yaml
jobs:
  example_matrix:
    strategy:
      max-parallel: 2
      matrix:
        version: [10, 12, 14]
        os: [ubuntu-latest, windows-latest]
```

레퍼런스 정보는 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategymax-parallel)을 참고하세요.
