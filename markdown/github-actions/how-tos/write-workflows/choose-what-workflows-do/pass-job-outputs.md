<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/pass-job-outputs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 작업 사이에 정보 전달하기

한 작업에서 다른 작업으로 정보를 전달하는 출력을 정의할 수 있습니다.

## 작업 출력 정의하고 사용하기

1. 출력을 가져올 작업이 들어 있는 워크플로 파일을 엽니다.
1. `jobs.<job_id>.outputs` 구문을 사용해 작업의 출력을 정의합니다. 예를 들어 다음 작업은 각각 `step1`과 `step2`의 결과에 매핑되는 `output1`과 `output2` 출력을 정의합니다.

    ```yaml
    jobs:
      job1:
        runs-on: ubuntu-latest
        outputs:
          output1: ${{ steps.step1.outputs.test }}
          output2: ${{ steps.step2.outputs.test }}
        steps:
          - id: step1
            run: echo "test=hello" >> "$GITHUB_OUTPUT"
          - id: step2
            run: echo "test=world" >> "$GITHUB_OUTPUT"
    ```

1. 이 출력에 접근하려는 별도의 작업에서 `jobs.<job_id>.needs` 구문을 사용해 원래 작업에 종속되게 합니다. 예를 들어 다음 작업은 실행되기 전에 `job1`이 완료되었는지 확인합니다.

    ```yaml
    jobs:
      # Assume job1 is defined as above
      job2:
        runs-on: ubuntu-latest
        needs: job1
    ```

1. 종속된 작업에서 출력에 접근하려면 `needs.<job_id>.outputs.<output_name>` 구문을 사용합니다. 예를 들어 다음 작업은 `job1`에 정의된 `output1`과 `output2` 출력에 접근합니다.

    ```yaml
    jobs:
      # Assume job1 is defined as above
      job2:
        runs-on: ubuntu-latest
        needs: job1
        steps:
          - env:
              OUTPUT1: ${{needs.job1.outputs.output1}}
              OUTPUT2: ${{needs.job1.outputs.output2}}
            run: echo "$OUTPUT1 $OUTPUT2"
    ```

## 다음 단계

작업 출력과 `needs` 컨텍스트에 대해 더 알아보려면 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idoutputs)의 다음 절을 참고하세요.

- [`jobs.<job_id>.outputs`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idoutputs)
- [`jobs.<job_id>.needs`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idneeds)

한 워크플로에서 다른 워크플로로 작업 출력을 전달하는 방법을 더 알아보려면 [워크플로 재사용하기](../../reuse-automations/reuse-workflows.md)의 다음 절을 참고하세요.

- [재사용 가능한 워크플로의 출력 사용하기](../../reuse-automations/reuse-workflows.md#using-outputs-from-a-reusable-workflow)
