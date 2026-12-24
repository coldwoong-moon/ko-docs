<!-- 원문: https://docs.github.com/en/actions/reference/security/secrets | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 시크릿 레퍼런스

GitHub Actions의 시크릿에 대한 기술 정보를 찾아보세요.

## 시크릿 이름 지정하기

!!! tip "Tip"

    GitHub가 로그에서 시크릿을 올바르게 수정하도록 하려면 구조화된 데이터를 시크릿의 값으로 사용하지 마세요.

시크릿 이름에는 다음 규칙이 적용됩니다.

- 영숫자 문자(`[a-z]`, `[A-Z]`, `[0-9]`) 또는 밑줄(`_`)만 포함할 수 있습니다. 공백은 허용되지 않습니다.
- `GITHUB_` 접두사로 시작하지 않아야 합니다.
- 숫자로 시작하지 않아야 합니다.
- 참조할 때 대소문자를 구분하지 않습니다. GitHub는 입력 방식과 관계없이 시크릿 이름을 대문자로 저장합니다.
- 생성된 리포지토리, 조직 또는 엔터프라이즈에서 고유해야 합니다.

이름이 같은 시크릿이 여러 수준에 있으면 가장 낮은 수준의 시크릿이 우선합니다. 예를 들어 조직 수준 시크릿의 이름이 리포지토리 수준 시크릿과 같으면 리포지토리 수준 시크릿이 우선합니다. 마찬가지로 조직, 리포지토리, 환경에 모두 이름이 같은 시크릿이 있으면 환경 수준 시크릿이 우선합니다.

## 시크릿의 제한

조직 시크릿은 최대 1,000개, 리포지토리 시크릿은 100개, 환경 시크릿은 100개까지 저장할 수 있습니다.

리포지토리에 만든 워크플로는 다음 수의 시크릿에 액세스할 수 있습니다.

- 100개의 리포지토리 시크릿 모두.
- 리포지토리에 100개가 넘는 조직 시크릿에 대한 액세스 권한이 할당된 경우 워크플로는 처음 100개의 조직 시크릿만 사용할 수 있습니다(시크릿 이름의 알파벳순으로 정렬).
- 100개의 환경 시크릿 모두.

시크릿의 크기는 48KB로 제한됩니다. 더 큰 시크릿을 저장하려면 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md#storing-large-secrets)를 참고하세요.

## GitHub Actions가 시크릿을 읽는 시점

조직 및 리포지토리 시크릿은 워크플로 실행이 대기열에 추가될 때 읽고, 환경 시크릿은 환경을 참조하는 작업이 시작될 때 읽습니다.

## 자동으로 가려지는 시크릿

GitHub는 워크플로 로그에서 다음과 같은 민감한 정보를 자동으로 수정합니다.

!!! note "Note"

    다른 유형의 민감한 정보도 자동으로 수정되기를 원하면 [커뮤니티 토론](https://github.com/orgs/community/discussions?discussions_q=is%3Aopen+label%3AActions)을 통해 문의하세요.

- 32바이트 및 64바이트 Azure 키
- Azure AD 클라이언트 앱 암호
- Azure Cache 키
- Azure Container Registry 키
- Azure Function 호스트 키
- Azure Search 키
- 데이터베이스 연결 문자열
- HTTP Bearer 토큰 헤더
- JWT
- NPM 작성자 토큰
- NuGet API 키
- v1 GitHub 설치 토큰
- v2 GitHub 설치 토큰(`ghp`, `gho`, `ghu`, `ghs`, `ghr`)
- v2 GitHub PAT

## 보안

시크릿 사용에 대한 보안 모범 사례는 [안전한 사용 레퍼런스](secure-use.md#use-secrets-for-sensitive-information)를 참고하세요.
