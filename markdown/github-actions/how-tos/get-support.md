<!-- 원문: https://docs.github.com/en/actions/how-tos/get-support | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions에 관해 GitHub 지원팀의 도움 받기

GitHub 지원팀이 GitHub Actions에 대해 어떤 도움을 줄 수 있는지 알아보세요.

GitHub Actions에 대한 지원을 받으려면 [GitHub 지원팀에 문의](https://docs.github.com/en/support/contacting-github-support)하면 됩니다.

## 진단 및 문제 해결 정보 제공하기

GitHub 지원팀은 비공개 및 내부 리포지토리의 내용을 볼 수 없으므로, 문의의 전체 맥락을 이해하고 예기치 않은 동작을 재현하기 위해 추가 정보를 요청할 수 있습니다. GitHub 지원팀에 처음 티켓을 제출할 때 이 정보를 제공하면 문의를 더 빨리 해결할 수 있습니다.

GitHub 지원팀이 요청하는 정보에는 다음이 포함될 수 있으며 이에 국한되지 않습니다.

- 워크플로 실행의 URL.

    예: `https://github.com/ORG/REPO/actions/runs/0123456789`

- 티켓에 `.txt` 파일로 첨부된 워크플로 `.yml` 파일. 워크플로에 대한 자세한 내용은 [워크플로](../concepts/workflows-and-actions/workflows.md#about-workflows)를 참고하세요.
- 실패한 워크플로 실행 예의 워크플로 실행 로그 사본. 워크플로 실행 로그에 대한 자세한 내용은 [워크플로 실행 로그 사용하기](monitor-workflows/use-workflow-run-logs.md#downloading-logs)를 참고하세요.
- 자체 호스팅 러너에서 이 워크플로를 실행하는 경우, 러너 안의 `_diag` 폴더에서 찾을 수 있는 자체 호스팅 러너 로그. 자체 호스팅 러너에 대한 자세한 내용은 [자체 호스팅 러너 모니터링과 문제 해결](manage-runners/self-hosted-runners/monitor-and-troubleshoot.md#reviewing-the-self-hosted-runner-application-log-files)을 참고하세요.

    자체 호스팅 러너 로그 파일 이름의 형식은 `Runner_YYYY####-xxxxxx-utc.log`와 `Worker_YYYY####-xxxxxx-utc.log`입니다.

!!! note "Note"

    파일의 확장자를 `.txt`나 `.zip`으로 변경해 지원 티켓에 파일을 첨부하세요. 로그나 워크플로 파일 조각 같은 텍스트 데이터를 티켓에 인라인으로 포함하는 경우 Markdown 코드 블록으로 올바르게 서식이 지정되어 있는지 확인하세요. 올바른 Markdown 서식에 대한 자세한 내용은 [기본 작성 및 서식 구문](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#quoting-code)을 참고하세요.

    잘못된 Markdown 구문으로 인해 서식이 손실되어 제공한 정보를 읽을 수 없으면 GitHub 지원팀은 정보를 첨부 파일로 또는 올바른 Markdown 서식으로 다시 제출해 달라고 요청할 수 있습니다.

!!! warning "Warning"

    GitHub 지원팀에 제공하는 모든 파일과 텍스트에서 토큰과 다른 시크릿 같은 민감한 정보가 제대로 삭제되었는지 확인하세요.

### 임시 러너 애플리케이션 로그 파일

GitHub 지원팀은 임시 러너의 러너 애플리케이션 로그 파일을 요청할 수 있습니다. GitHub는 자체 호스팅 임시 러너의 러너 애플리케이션 로그 파일을 전달하고 보존하는 메커니즘이 구현되어 있을 것으로 예상하고 이를 권장합니다. 러너 애플리케이션 로그 파일과 자체 호스팅 러너 문제 해결에 대한 자세한 내용은 [자체 호스팅 러너 모니터링과 문제 해결](manage-runners/self-hosted-runners/monitor-and-troubleshoot.md#reviewing-the-self-hosted-runner-application-log-files)을 참고하세요.

### Actions Runner Controller

Actions Runner Controller(ARC)를 사용하는 경우 GitHub 지원팀은 컨트롤러, 리스너, 러너 파드의 전체 로그를 제출해 달라고 요청할 수 있습니다. Actions Runner Controller의 로그를 수집하는 방법에 대한 자세한 내용은 [Actions Runner Controller 오류 해결하기](../tutorials/use-actions-runner-controller/troubleshoot.md#checking-the-logs-of-the-controller-and-runner-set-listener)를 참고하세요.

Actions Runner Controller에 대한 지원 범위에 대한 자세한 내용은 [Actions Runner Controller 지원](../concepts/runners/support-for-arc.md)을 참고하세요.

### CodeQL과 GitHub Actions

CodeQL 분석 워크플로에 대한 지원을 요청하는 경우 GitHub 지원팀은 CodeQL 디버깅 아티팩트의 사본을 요청할 수 있습니다. CodeQL 분석 워크플로의 디버깅 아티팩트에 대한 자세한 내용은 [로그가 충분히 자세하지 않음](https://docs.github.com/en/code-security/reference/code-scanning/troubleshoot-analysis-errors/logs-not-detailed-enough#creating-codeql-debugging-artifacts)을 참고하세요.

GitHub 지원팀에 디버깅 아티팩트를 제공하려면 샘플 워크플로 실행에서 CodeQL 디버깅 아티팩트를 다운로드해 티켓에 `.zip` 파일로 첨부하세요. 워크플로 아티팩트 다운로드에 대한 자세한 내용은 [워크플로 아티팩트 다운로드하기](manage-workflow-runs/download-workflow-artifacts.md)를 참고하세요.

CodeQL 디버깅 아티팩트 `.zip` 파일이 너무 커서 티켓에 업로드할 수 없으면 GitHub 지원팀에 알려 주세요. 함께 다음 단계를 결정하겠습니다.

## 지원 범위

지원 요청이 지원팀이 도울 수 있는 범위를 벗어나는 경우, GitHub 지원팀 외부에서 문제를 해결하기 위한 다음 단계를 권장할 수 있습니다. 요청이 주로 다음에 관한 것이면 지원 요청이 GitHub 지원팀의 범위를 벗어날 수 있습니다.

- Jira 같은 타사 통합
- Jenkins 같은 CI/CD
- Azure DevOps(Azure 지원팀에 문의하세요)
- 스크립트 작성
- SAML ID 제공업체 같은 외부 인증 시스템의 구성
- 오픈 소스 프로젝트
- CodeQL용 새 쿼리 작성 또는 디버깅
- 가상 네트워크 설정, 사용자 지정 방화벽, 프록시 규칙 같은 클라우드 공급자 구성
- Kubernetes 설정이나 네트워킹 같은 컨테이너 오케스트레이션
- 워크플로 및 데이터 관리에 대한 상세 지원
- GitHub Actions 사용자 지정 이미지의 사용자 지정 및 도구 설치에 대한 포괄적인 지원
- 미리 보기 기능. 공개 미리 보기, 비공개 미리 보기, 기술 미리 보기 기능은 GitHub 지원팀의 범위를 벗어납니다.
- Experimental이라는 레이블이 있는 GitHub Copilot 기능. 지원 목적상 이러한 기능은 공개 미리 보기 기능으로 취급되며 GitHub 지원팀의 범위를 벗어납니다.
- GitHub Copilot 제안
- GitHub Copilot 소비량 질문. GitHub 지원팀은 Copilot 사용량 소비를 감사하거나 분석하지 않습니다. 지원팀은 청구 모델을 설명하고 사용 가능한 사용량 보고 문서를 안내할 수 있지만, 사용량이 많아 보이는 이유나 포함된 사용량이 예상보다 빨리 소진된 이유를 확인할 수는 없습니다.
- 종량제 청구 설명. GitHub 지원팀은 종량제 GitHub 청구 제품의 사용량 보고나 지출 추세를 해석하지 않으며, 해당 데이터를 기반으로 권장 사항을 제공하지도 않습니다. 자세한 내용은 [청구 주기](https://docs.github.com/en/billing/concepts/billing-cycles)를 참고하세요.

GitHub Copilot은 AI 기반 코드 제안과 응답을 제공합니다. 법적 약관에 명시된 대로, 반영하기로 선택한 제안을 포함해 코드에 대한 모든 책임은 사용자에게 있습니다. Copilot 응답의 품질, 정확성, 관련성 또는 기능이 항상 기대에 부합하지는 않을 수 있으며 실수가 발생할 수 있습니다. Copilot의 제안을 사용할지는 사용자가 결정하며, GitHub는 다른 사람의 권리를 침해할 수 있는 방식으로 제안이 사용되는 것을 방지하기 위해 합리적인 정책과 관행을 구현할 것을 강력히 권장합니다. 여기에는 Copilot에서 제공하는 필터링 기능 사용이 포함되며 이에 국한되지 않습니다.

Copilot이 생성한 제안과 출력은 지원 범위에 포함되지 않습니다. GitHub 지원팀은 Copilot 응답의 정확성이나 적합성을 보장할 수 없으며 생성된 결과에 대해 책임을 지지 않습니다. 특정 제안에 대한 우려가 있으면 제공된 모든 링크와 정보를 검토해 정확성과 요구 사항 준수를 확인하세요. 자세한 내용은 [GitHub Copilot 약관](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#github-copilot)과 [Copilot 사용 모범 사례](https://docs.github.com/en/copilot/get-started/best-practices)를 참고하세요.

**GitHub 지원팀은 중단된 GitHub Enterprise Server 릴리스에 대한 지원을 제공하지 않습니다.** 중단된 릴리스를 실행 중이면 효과적으로 도움을 드릴 수 있도록 지원 티켓을 열기 전에 지원되는 버전으로 업그레이드하세요.

지원 범위를 벗어나는 주제에 대한 지원이나 팀을 위한 가이드 컨설팅, 워크숍, 교육이 필요하면 플랫폼을 최적으로 사용하는 데 도움이 되는 전문 서비스를 제공하는 [GitHub Expert Services](https://github.com/services/)에 문의하세요.

문제가 범위를 벗어나는지 확실하지 않으면 티켓을 여세요. 가장 좋은 진행 방법을 결정하도록 기꺼이 도와드리겠습니다.
