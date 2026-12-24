<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 조건을 사용해 작업 실행 제어하기

조건이 충족되지 않으면 작업이 실행되지 않게 합니다.

`jobs.<job_id>.if` 조건을 사용해 조건이 충족되지 않으면 작업이 실행되지 않게 할 수 있습니다. 지원되는 모든 컨텍스트와 표현식을 사용해 조건을 만들 수 있습니다. 이 키에서 지원되는 컨텍스트에 대한 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md#context-availability)를 참고하세요.

셸이 실행하는 조건(예: `[[ $variable == "prefix"* ]]`)은 `jobs.<job_id>.if`에서 평가할 수 없습니다. 이러한 조건은 `jobs.<job_id>.steps[*].run` 안에 작성해야 합니다.

### 예제: 특정 리포지토리에서만 작업 실행하기

이 예제는 `if`를 사용해 `production-deploy` 작업을 실행할 수 있는 시점을 제어합니다. 리포지토리 이름이 `octo-repo-prod`이고 `octo-org` 조직 안에 있을 때만 실행됩니다. 그렇지 않으면 작업은 *건너뜀*(skipped)으로 표시됩니다.

```yaml
name: example-workflow
on: [push]
jobs:
  production-deploy:
    if: ${{ github.repository == 'octo-org/octo-repo-prod' }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: '14'
      - run: npm install -g bats
```

건너뛴 작업에는 "This check was skipped."라는 메시지가 표시됩니다.

!!! note "Note"

    건너뛴 작업은 상태를 "Success"로 보고합니다. 필수 검사이더라도 풀 리퀘스트의 병합을 막지 않습니다.

작업을 건너뛰거나 예기치 않게 실행된 이유를 디버그하려면 작업 조건 표현식 로그를 볼 수 있습니다. 자세한 내용은 [작업 조건 표현식 로그 보기](../../monitor-workflows/view-job-condition-logs.md)를 참고하세요.
