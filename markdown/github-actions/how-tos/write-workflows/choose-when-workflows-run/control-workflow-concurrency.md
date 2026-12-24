<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로와 작업의 동시성 제어하기

동시에 실행할 수 있는 워크플로와 작업을 관리합니다.

## 다양한 시나리오에서 동시성 사용하기

`jobs.<job_id>.concurrency`를 사용해 같은 동시성 그룹을 사용하는 작업이나 워크플로가 한 번에 하나만 실행되게 할 수 있습니다. 동시성 그룹은 어떤 문자열이나 표현식이든 될 수 있습니다. 허용되는 표현식 컨텍스트는 [`github`](../../../reference/workflows-and-actions/contexts.md#github-context), [`inputs`](../../../reference/workflows-and-actions/contexts.md#inputs-context), [`vars`](../../../reference/workflows-and-actions/contexts.md#vars-context), [`needs`](../../../reference/workflows-and-actions/contexts.md#needs-context), [`strategy`](../../../reference/workflows-and-actions/contexts.md#strategy-context), [`matrix`](../../../reference/workflows-and-actions/contexts.md#matrix-context)입니다. 표현식에 대한 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../../reference/workflows-and-actions/expressions.md)를 참고하세요.

워크플로 수준에서 `concurrency`를 지정할 수도 있습니다. 자세한 내용은 [`concurrency`](../../../reference/workflows-and-actions/workflow-syntax.md#concurrency)를 참고하세요.

즉, 동시성 그룹에서 실행 중인 작업이나 워크플로는 언제나 최대 하나입니다. 동시 작업이나 워크플로가 대기열에 들어갈 때 리포지토리에서 같은 동시성 그룹을 사용하는 다른 작업이나 워크플로가 진행 중이면, 대기열에 들어간 작업이나 워크플로는 `pending` 상태가 됩니다. 기본적으로 같은 동시성 그룹에 이미 있는 `pending` 작업이나 워크플로는 취소되고, 새로 대기열에 들어간 작업이나 워크플로가 그 자리를 차지합니다.

같은 동시성 그룹에서 현재 실행 중인 작업이나 워크플로도 취소하려면 `cancel-in-progress: true`를 지정합니다. 같은 동시성 그룹에서 현재 실행 중인 작업이나 워크플로를 조건에 따라 취소하려면, 허용되는 표현식 컨텍스트를 사용해 `cancel-in-progress`를 표현식으로 지정할 수 있습니다.

같은 동시성 그룹에서 둘 이상의 `pending` 작업이나 워크플로 실행이 대기할 수 있게 하려면 선택적인 `queue` 프로퍼티를 사용합니다. `queue` 프로퍼티는 다음 값을 받습니다.

- `single`(기본값): 동시성 그룹에서 최대 하나의 작업이나 워크플로 실행만 `pending` 상태일 수 있습니다. 새 작업이나 워크플로 실행이 대기열에 들어가면, 같은 그룹에 있던 `pending` 작업이나 워크플로 실행은 취소되고 새것으로 대체됩니다.
- `max`: 동시성 그룹에서 최대 100개의 작업이나 워크플로 실행이 `pending` 상태일 수 있습니다. 대기열이 가득 차면 추가되는 작업이나 워크플로 실행은 취소됩니다.

`queue: max`와 `cancel-in-progress: true`의 조합은 허용되지 않으며 워크플로 유효성 검사 오류가 발생합니다.

!!! note "Note"

    - 동시성 그룹 이름은 대소문자를 구분하지 않습니다. 예를 들어 `prod`와 `Prod`는 같은 동시성 그룹으로 취급됩니다.
    - 같은 동시성 그룹에 있는 작업이나 워크플로 실행은 각 워크플로가 디스패치된 시각이 아니라 동시성 그룹에서 대기를 시작한 시각에 따라 선입선출(FIFO) 순서로 처리됩니다. 작업이나 실행이 실제로 시작되는 시각은 달라질 수 있으므로 순서는 보장되지 않습니다.

### 예제: 동시성과 기본 동작 사용하기

GitHub Actions의 기본 동작은 여러 작업이나 워크플로 실행이 동시에 실행되도록 허용하는 것입니다. `concurrency` 키워드를 사용하면 워크플로 실행의 동시성을 제어할 수 있습니다.

예를 들어 트리거 조건을 정의한 바로 뒤에 `concurrency` 키워드를 사용해 특정 브랜치에 대한 전체 워크플로 실행의 동시성을 제한할 수 있습니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

작업 수준에서 `concurrency` 키워드를 사용해 워크플로 안의 작업 동시성을 제한할 수도 있습니다.

```yaml
on:
  push:
    branches:
      - main

jobs:
  job-1:
    runs-on: ubuntu-latest
    concurrency:
      group: example-group
      cancel-in-progress: true
```

### 예제: 동시성 그룹

동시성 그룹은 같은 동시성 키를 공유하는 워크플로 실행이나 작업의 실행을 관리하고 제한하는 방법을 제공합니다.

`concurrency` 키는 워크플로나 작업을 동시성 그룹으로 묶는 데 사용합니다. `concurrency` 키를 정의하면 GitHub Actions는 그 키를 사용하는 워크플로나 작업이 언제나 하나만 실행되게 합니다. 같은 `concurrency` 키로 새 워크플로 실행이나 작업이 시작되면, GitHub Actions는 그 키로 이미 실행 중인 워크플로나 작업을 취소합니다. `concurrency` 키는 하드코딩된 문자열이거나, 컨텍스트 변수가 포함된 동적 표현식일 수 있습니다.

워크플로나 작업이 동시성 그룹의 일부가 되도록 워크플로에 동시성 조건을 정의할 수 있습니다.

즉, 워크플로 실행이나 작업이 시작되면 GitHub는 같은 동시성 그룹에서 이미 진행 중인 워크플로 실행이나 작업을 취소합니다. 스테이징 환경에 배포하는 데 사용하는 것과 같은 특정 워크플로나 작업 모음이 병렬로 실행되지 않게 해, 충돌을 일으키거나 필요 이상으로 많은 리소스를 소비할 수 있는 동작을 막고 싶을 때 유용합니다.

이 예제에서 `job-1`은 `staging_environment`라는 동시성 그룹의 일부입니다. 따라서 `job-1`의 새 실행이 트리거되면 `staging_environment` 동시성 그룹에서 이미 진행 중인 같은 작업의 실행은 모두 취소됩니다.

```yaml
jobs:
  job-1:
    runs-on: ubuntu-latest
    concurrency:
      group: staging_environment
      cancel-in-progress: true
```

또는 워크플로에서 `concurrency: ci-${{ github.ref }}`와 같은 동적 표현식을 사용하면, 워크플로나 작업은 `ci-` 뒤에 워크플로를 트리거한 브랜치나 태그의 참조가 붙은 이름의 동시성 그룹에 속하게 됩니다. 이 예제에서 이전 실행이 아직 진행 중일 때 main 브랜치에 새 커밋을 푸시하면, 이전 실행은 취소되고 새 실행이 시작됩니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

### 예제: 대기 중인 실행 여러 개를 대기열에 넣기

기본적으로 동시성 그룹에서는 한 번에 하나의 작업이나 워크플로 실행만 `pending` 상태일 수 있습니다. 여러 실행을 취소하지 않고 대기열에 넣으려면 `queue: max`를 설정합니다. `queue: max`를 사용하면 최대 100개의 작업이나 워크플로 실행이 동시성 그룹에서 대기할 수 있으며, 대기열이 가득 차면 추가되는 실행은 취소됩니다.

예를 들어 다음 워크플로는 `production` 환경에 대한 배포를 대기열에 넣고, 각 실행이 동시성 그룹에서 대기를 시작한 시각에 따라 순서대로 한 번에 하나씩 처리합니다.

```yaml
on:
  push:
    branches:
      - main

concurrency:
  group: production-deploy
  queue: max
```

`queue: max`는 `cancel-in-progress: true`와 결합할 수 없습니다. 두 옵션이 진행 중인 실행을 처리하는 방식에 대해 서로 충돌하는 동작을 나타내기 때문입니다.

### 예제: 동시성을 사용해 진행 중인 작업이나 실행 취소하기

GitHub Actions에서 동시성을 사용해 진행 중인 작업이나 실행을 취소하려면, `cancel-in-progress` 옵션을 `true`로 설정한 `concurrency` 키를 사용할 수 있습니다.

```yaml
concurrency:
  group: ${{ github.ref }}
  cancel-in-progress: true
```

이 예제에서 특정 동시성 그룹을 정의하지 않으면 GitHub Actions는 진행 중인 작업이나 워크플로의 *모든* 실행을 취소합니다.

### 예제: 대체 값 사용하기

특정 이벤트에만 정의되는 프로퍼티로 그룹 이름을 만든다면 대체 값을 사용할 수 있습니다. 예를 들어 `github.head_ref`는 `pull_request` 이벤트에만 정의됩니다. 워크플로가 `pull_request` 이벤트 외에 다른 이벤트에도 반응한다면, 구문 오류를 피하기 위해 대체 값을 제공해야 합니다. 다음 동시성 그룹은 `pull_request` 이벤트에서만 진행 중인 작업이나 실행을 취소합니다. `github.head_ref`가 정의되지 않으면 동시성 그룹은 실행 ID를 대체 값으로 사용하며, 실행 ID는 고유하고 해당 실행에 항상 정의되어 있습니다.

```yaml
concurrency:
  group: ${{ github.head_ref || github.run_id }}
  cancel-in-progress: true
```

### 예제: 현재 워크플로의 진행 중인 작업이나 실행만 취소하기

같은 리포지토리에 워크플로가 여러 개 있다면, 다른 워크플로의 진행 중인 작업이나 실행이 취소되지 않도록 동시성 그룹 이름이 워크플로마다 고유해야 합니다. 그렇지 않으면 워크플로와 관계없이 이전에 진행 중이거나 대기 중이던 작업이 모두 취소됩니다.

같은 워크플로의 진행 중인 실행만 취소하려면 `github.workflow` 프로퍼티를 사용해 동시성 그룹을 만들 수 있습니다.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

### 예제: 특정 브랜치에서 진행 중인 작업만 취소하기

특정 브랜치에서는 진행 중인 작업을 취소하고 다른 브랜치에서는 취소하지 않으려면, `cancel-in-progress`에 조건 표현식을 사용할 수 있습니다. 예를 들어 개발 브랜치에서는 진행 중인 작업을 취소하고 릴리스 브랜치에서는 취소하지 않으려는 경우에 사용할 수 있습니다.

릴리스 브랜치에서 실행 중이 아닐 때 같은 워크플로의 진행 중인 실행만 취소하려면, `cancel-in-progress`를 다음과 비슷한 표현식으로 설정할 수 있습니다.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ !contains(github.ref, 'release/')}}
```

이 예제에서 `release/1.2.3` 브랜치에 여러 번 푸시해도 진행 중인 실행은 취소되지 않습니다. `main` 같은 다른 브랜치에 푸시하면 진행 중인 실행이 취소됩니다.

## 조직이나 엔터프라이즈의 현재 작업 모니터링하기

동시성이나 대기열과 관련된 제약을 파악하려면 조직이나 엔터프라이즈의 GitHub 호스팅 러너에서 현재 처리 중인 작업 수를 확인할 수 있습니다. 자세한 내용은 [현재 작업 보기](../../manage-runners/github-hosted-runners/view-current-jobs.md)를 참고하세요.
