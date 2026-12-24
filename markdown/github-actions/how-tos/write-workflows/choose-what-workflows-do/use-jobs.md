<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-jobs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로에서 작업 사용하기

워크플로를 사용해 여러 작업을 실행합니다.

## 사전 요구 사항

워크플로에 작업을 구현하려면 작업이 무엇인지 이해해야 합니다. [GitHub Actions 이해하기](../../../get-started/understand-github-actions.md#jobs)를 참고하세요.

## 작업의 ID 설정하기

`jobs.<job_id>`를 사용해 작업에 고유한 식별자를 부여합니다. 키 `job_id`는 문자열이고 그 값은 작업 구성 데이터의 맵입니다. `<job_id>`는 `jobs` 객체에서 고유한 문자열로 바꿔야 합니다. `<job_id>`는 문자나 `_`로 시작해야 하며, 영숫자, `-`, `_`만 포함할 수 있습니다.

### 예제: 작업 만들기

이 예제에서는 두 개의 작업을 만들었으며, `job_id` 값은 `my_first_job`과 `my_second_job`입니다.

```yaml
jobs:
  my_first_job:
    name: My first job
  my_second_job:
    name: My second job
```

## 작업의 이름 설정하기

`jobs.<job_id>.name`을 사용해 GitHub UI에 표시되는 작업의 이름을 설정합니다.

## 선행 작업 정의하기

`jobs.<job_id>.needs`를 사용해 이 작업이 실행되기 전에 성공적으로 완료되어야 하는 작업을 지정합니다. 값은 문자열이나 문자열 배열일 수 있습니다. 작업이 실패하거나 건너뛰어지면, 작업을 계속하게 하는 조건 표현식을 사용하지 않는 한 그 작업을 필요로 하는 모든 작업도 건너뜁니다. 실행에 서로를 필요로 하는 일련의 작업이 있으면, 실패나 건너뜀은 그 지점부터 종속성 체인에 있는 모든 작업에 적용됩니다. 종속된 작업이 성공하지 않았더라도 작업을 실행하려면 `jobs.<job_id>.if`에서 `always()` 조건 표현식을 사용하세요.

### 예제: 종속된 작업이 성공해야 하는 경우

```yaml
jobs:
  job1:
  job2:
    needs: job1
  job3:
    needs: [job1, job2]
```

이 예제에서 `job1`이 성공적으로 완료되어야 `job2`가 시작되고, `job3`은 `job1`과 `job2`가 모두 완료될 때까지 기다립니다.

이 예제의 작업은 다음 순서로 실행됩니다.

1. `job1`
1. `job2`
1. `job3`

### 예제: 종속된 작업이 성공하지 않아도 되는 경우

```yaml
jobs:
  job1:
  job2:
    needs: job1
  job3:
    if: ${{ always() }}
    needs: [job1, job2]
```

이 예제에서 `job3`은 `always()` 조건 표현식을 사용하므로, `job1`과 `job2`의 성공 여부와 관계없이 두 작업이 완료된 뒤에 항상 실행됩니다. 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../../reference/workflows-and-actions/expressions.md#status-check-functions)를 참고하세요.

## 매트릭스로 서로 다른 변수를 사용해 작업 실행하기

운영 체제나 언어 버전 같은 변수의 서로 다른 조합으로 작업을 자동으로 실행하려면 워크플로에 `matrix` 전략을 정의합니다.

자세한 내용은 [워크플로에서 작업의 변형 실행하기](run-job-variations.md)를 참고하세요.
