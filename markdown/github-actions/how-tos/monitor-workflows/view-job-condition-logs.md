<!-- 원문: https://docs.github.com/en/actions/how-tos/monitor-workflows/view-job-condition-logs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 작업 조건 표현식 로그 보기

GitHub Actions에서 작업 수준 `if` 조건의 표현식 평가 로그에 액세스하고 해석하는 방법을 알아보세요.

작업의 `if` 조건이 평가되면 GitHub Actions는 결과를 이해하는 데 도움이 되도록 표현식 평가를 로그에 기록합니다. 이는 작업을 건너뛴 이유와 건너뛸 것으로 예상한 작업이 실행된 이유를 모두 디버그하는 데 유용합니다.

## 표현식 로그에 액세스하기

1. 워크플로 실행 요약으로 이동합니다.
1. 작업을 클릭합니다.
1. **![톱니바퀴 아이콘](../../../../github-actions/img/octicon-gear.svg){width="16"}**을 클릭합니다.
1. **Download log archive**를 선택합니다.
1. ZIP 파일의 압축을 풀고 `JOB-NAME/system.txt` 파일을 엽니다.

## 로그 출력 이해하기

시스템 로그에는 다음과 같이 표현식 평가가 표시됩니다.

```text
Evaluating: (success() && ((github.repository == 'octo-org/octo-repo-prod')))
Expanded: (true && (('my-username/octo-repo-prod' == 'octo-org/octo-repo-prod')))
Result: false
```

| 줄 | 설명 |
|------|-------------|
| **Evaluating** | 워크플로 파일에 있는 원래 `if` 표현식입니다. |
| **Expanded** | 컨텍스트 값이 대입된 표현식입니다. 런타임에 정확히 어떤 값이 사용되었는지 보여 줍니다. |
| **Result** | 최종 평가 결과입니다(`true` 또는 `false`). |

이 예에서 확장된 줄은 `github.repository`가 `'octo-org/octo-repo-prod'`가 아니라 `'my-username/octo-repo-prod'`였음을 보여 주며, 이 때문에 조건이 `false`로 평가되었습니다.

!!! note "Note"

    표현식 로그는 작업 수준 `if` 조건에만 사용할 수 있습니다. 단계 수준 조건의 경우 디버그 로깅을 활성화하면 작업 로그에서 표현식 평가를 볼 수 있습니다. 자세한 내용은 [디버그 로깅 활성화하기](enable-debug-logging.md)를 참고하세요.
