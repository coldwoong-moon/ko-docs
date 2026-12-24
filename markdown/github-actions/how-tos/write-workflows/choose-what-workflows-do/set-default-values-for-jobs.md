<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/set-default-values-for-jobs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 기본 셸과 작업 디렉터리 설정하기

워크플로의 모든 작업이나 작업의 모든 단계에 적용할 기본 설정을 정의합니다.

## 개요

`defaults`를 사용해 워크플로의 모든 작업에 적용되는 기본 설정의 `map`을 만듭니다. 한 작업에서만 사용할 수 있는 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`jobs.<job_id>.defaults`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_iddefaults)를 참고하세요.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## 기본 셸과 작업 디렉터리 설정하기

`defaults.run`을 사용해 워크플로의 모든 [`run`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsrun) 단계에 기본 `shell`과 `working-directory` 옵션을 제공할 수 있습니다. 한 작업에서만 사용할 수 있는 `run`의 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`jobs.<job_id>.defaults.run`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_iddefaultsrun)을 참고하세요. 이 키워드에서는 컨텍스트나 표현식을 사용할 수 없습니다.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

### 예제: 기본 셸과 작업 디렉터리 설정하기

```yaml
defaults:
  run:
    shell: bash
    working-directory: ./scripts
```

## 특정 작업의 기본값 설정하기

`jobs.<job_id>.defaults`를 사용해 작업의 모든 단계에 적용되는 기본 설정의 `map`을 만듭니다. 워크플로 전체의 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`defaults`](../../../reference/workflows-and-actions/workflow-syntax.md#defaults)를 참고하세요.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

## 작업의 기본 셸과 작업 디렉터리 설정하기

`jobs.<job_id>.defaults.run`을 사용해 작업의 모든 `run` 단계에 기본 `shell`과 `working-directory`를 제공합니다.

작업의 모든 [`run`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsrun) 단계에 기본 `shell`과 `working-directory` 옵션을 제공할 수 있습니다. 워크플로 전체에 대한 `run`의 기본 설정도 설정할 수 있습니다. 자세한 내용은 [`defaults.run`](../../../reference/workflows-and-actions/workflow-syntax.md#defaultsrun)을 참고하세요.

이 값은 `jobs.<job_id>.defaults.run`과 `jobs.<job_id>.steps[*].run` 수준에서 재정의할 수 있습니다.

같은 이름의 기본 설정이 둘 이상 정의되어 있으면 GitHub는 가장 구체적인 기본 설정을 사용합니다. 예를 들어 작업에 정의된 기본 설정은 워크플로에 정의된 같은 이름의 기본 설정을 재정의합니다.

### 예제: 작업의 기본 `run` 단계 옵션 설정하기

```yaml
jobs:
  job1:
    runs-on: ubuntu-latest
    defaults:
      run:
        shell: bash
        working-directory: ./scripts
```
