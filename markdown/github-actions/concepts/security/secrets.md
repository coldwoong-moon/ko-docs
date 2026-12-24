<!-- 원문: https://docs.github.com/en/actions/concepts/security/secrets | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 시크릿

GitHub Actions 워크플로에서 사용하는 시크릿을 알아봅니다.

## 시크릿 소개

시크릿을 사용하면 민감한 정보를 조직, 리포지토리, 리포지토리 환경에 저장할 수 있습니다. 시크릿은 조직, 리포지토리, 리포지토리 환경에서 만들어 GitHub Actions 워크플로에서 사용하는 변수입니다.

GitHub Actions는 워크플로에 시크릿을 명시적으로 포함한 경우에만 시크릿을 읽을 수 있습니다.

## 시크릿의 동작 방식

시크릿은 GitHub에 도달하기 전에 암호화되도록 [Libsodium sealed boxes](https://libsodium.gitbook.io/doc/public-key_cryptography/sealed_boxes)를 사용합니다. 이 암호화는 시크릿을 [UI로](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md#creating-secrets-for-a-repository) 또는 [REST API](https://docs.github.com/en/rest/actions/secrets)로 제출할 때 이루어집니다. 이러한 클라이언트 측 암호화는 GitHub 인프라 안에서 우발적인 로깅(예: 예외 로그와 요청 로그 등)과 관련된 위험을 최소화하는 데 도움이 됩니다. 시크릿이 업로드되면 GitHub는 시크릿을 복호화해 워크플로 런타임에 주입할 수 있습니다.

## 조직 수준 시크릿

조직 수준 시크릿을 사용하면 여러 리포지토리에서 시크릿을 공유할 수 있어 중복된 시크릿을 만들 필요가 줄어듭니다. 또한 한곳에서 조직 시크릿을 업데이트하면 그 시크릿을 사용하는 모든 리포지토리 워크플로에 변경 사항이 적용됩니다.

조직의 시크릿을 만들 때 정책을 사용해 리포지토리별로 접근을 제한할 수 있습니다. 예를 들어 모든 리포지토리에 접근 권한을 부여하거나, 비공개 리포지토리 또는 지정한 리포지토리 목록으로만 접근을 제한할 수 있습니다.

환경 시크릿의 경우 필수 검토자를 활성화해 시크릿 접근을 제어할 수 있습니다. 필수 승인자가 승인할 때까지 워크플로 작업은 환경 시크릿에 접근할 수 없습니다.

액션이 시크릿을 사용할 수 있게 하려면 워크플로 파일에서 시크릿을 입력이나 환경 변수로 설정해야 합니다. 액션이 어떤 입력과 환경 변수를 요구하는지는 액션의 README 파일을 확인하세요. [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsenv)을 참고하세요.

## 자격 증명 권한 제한하기

자격 증명을 생성할 때는 가능한 한 최소한의 권한을 부여하는 것이 좋습니다. 예를 들어 개인 자격 증명 대신 [배포 키](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys#deploy-keys)나 서비스 계정을 사용하세요. 읽기 전용 권한으로 충분하다면 그 권한만 부여하고, 접근을 최대한 제한하세요.

personal access token (classic)을 생성할 때는 필요한 최소한의 범위만 선택하세요. fine-grained personal access token을 생성할 때는 필요한 최소한의 권한과 리포지토리 접근만 선택하세요.

개인용 액세스 토큰 대신 GitHub App 사용을 고려하세요. GitHub App은 fine-grained personal access token과 비슷하게 세분화된 권한과 수명이 짧은 토큰을 사용합니다. 개인용 액세스 토큰과 달리 GitHub App은 사용자에 묶여 있지 않으므로, 앱을 설치한 사용자가 조직을 떠나더라도 워크플로가 계속 동작합니다. 자세한 내용은 [GitHub Actions 워크플로에서 GitHub App으로 인증된 API 요청 보내기](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/making-authenticated-api-requests-with-a-github-app-in-a-github-actions-workflow)를 참고하세요.

## 자동으로 가려지는 시크릿

GitHub Actions는 워크플로 로그에 출력되는 모든 GitHub 시크릿의 내용을 자동으로 가립니다.

GitHub Actions는 시크릿으로 저장되지 않았더라도 민감한 것으로 인식된 정보도 가립니다. 자동으로 가려지는 시크릿의 목록은 [시크릿 레퍼런스](../../reference/security/secrets.md#automatically-redacted-secrets)를 참고하세요.

시크릿 값은 여러 방식으로 변환될 수 있으므로 이러한 가림 처리는 보장되지 않습니다. 또한 러너는 현재 작업에서 사용된 시크릿만 가릴 수 있습니다. 따라서 시크릿이 확실히 가려지게 하고 시크릿과 관련된 다른 위험을 제한하기 위해 미리 따라야 할 보안 조치가 있습니다. 시크릿에 대한 보안 모범 사례 목록은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#use-secrets-for-sensitive-information)를 참고하세요.

## 더 읽을거리

- [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)
- [GitHub Actions 시크릿용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/secrets)
