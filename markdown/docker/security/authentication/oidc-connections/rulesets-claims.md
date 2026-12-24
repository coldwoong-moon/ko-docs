<!-- 원문: https://docs.docker.com/security/authentication/oidc-connections/rulesets-claims/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OIDC 규칙 세트와 주체 클레임 구성

**구독:** Team, Business<br>
**대상:** 관리자

규칙 세트와 주체 클레임은 OIDC 연결에서 어떤 GitHub 워크플로가 어떤 Docker 리소스를 사용할 수 있는지 인가합니다.

## 규칙 세트

워크플로가 OIDC 교환을 트리거하면 Docker는 토큰의 주체 클레임을 연결에 있는 모든 규칙 세트와 대조합니다. 주체 클레임이 일치하면 Docker는 해당 규칙 세트의 리소스와 범위를 부여합니다.

각 규칙 세트에는 다음 필드가 있습니다.

- **Ruleset name**: 규칙 세트의 이름입니다.
- **Subject claim**: GitHub ID 토큰의 `sub` 문자열 하나입니다.
- **Resources**: 워크플로가 접근할 수 있는 대상입니다.
- **Scopes**: 해당 리소스에 부여되는 접근 권한입니다.

연결 하나에 규칙 세트를 1개에서 5개까지 추가할 수 있습니다. 둘 이상의 규칙 세트가 토큰과 일치하면 Docker는 해당 리소스와 범위의 합집합을 부여합니다. 조직이 보유할 수 있는 연결 수도 구독에 따라 제한됩니다. [연결 제한](index.md#connection-limits)을 참고하세요.

## 주체 클레임

주체 클레임(subject claim)은 GitHub가 발급한 JWT ID 토큰의 `sub` 필드입니다. 워크플로의 조직, 저장소, 브랜치, 환경 및 관련 세부 정보를 하나의 문자열로 인코딩합니다. 저장소, 브랜치, 태그, 풀 리퀘스트, 환경은 별도의 필드가 아니라 이 문자열의 일부입니다.

기본 형식은 다음과 같습니다.

```text
repo:<org>/<repo>:ref:refs/heads/<branch>
```

와일드카드를 사용해 여러 저장소나 브랜치를 일치시킬 수 있습니다.

| 패턴                                        | 일치 대상                                              |
| :--------------------------------------------- | :--------------------------------------------------- |
| `repo:my-org/my-repo:ref:refs/heads/main`      | 특정 저장소의 `main` 브랜치만      |
| `repo:my-org/*`                                | 조직의 모든 저장소                 |
| `repo:my-org/my-repo:ref:refs/heads/release-*` | `release-`로 시작하는 모든 브랜치                |

!!! note "Note"

    2026년 7월 15일 이후에 생성된 GitHub 저장소는 기본 주체 클레임에 변경 불가능한 식별자를 사용합니다. 예: `repo:octocat@123456/my-repo@456789:ref:refs/heads/main`. 자세한 내용은 [GitHub 변경 로그](https://github.blog/changelog/2026-04-23-immutable-subject-claims-for-github-actions-oidc-tokens/)를 참고하세요.

전체 형식 목록은 [GitHub의 OpenID Connect 레퍼런스](https://docs.github.com/en/actions/reference/security/oidc)를 참고하세요.

## 자료

리소스는 Docker Hub 저장소 또는 Docker Build Cloud 빌더입니다. 일치하는 규칙 세트의 범위에 따라 워크플로가 정의된 리소스로 할 수 있는 작업이 결정됩니다.

- 저장소 리소스는 조직에 있는 Docker Hub 저장소입니다. **Image Pull**과 **Image Push**는 해당 저장소에 적용됩니다. **Read public repositories**는 공개 저장소에 적용됩니다.
- Docker Build Cloud 리소스는 **Cloud Connect** 범위를 사용하므로 워크플로가 Docker Build Cloud에 연결하고 빌드할 수 있습니다.

저장소 권한은 일치하는 모든 규칙 세트에 걸쳐 합쳐집니다. **Image Push**에는 풀 권한이 포함됩니다. 특정 저장소에 정확히 지정된 **Image Pull** 권한은 그 저장소에도 일치하는 더 넓은 **Image Push** 권한을 제한하지 않습니다. 풀만 가능하게 하려면 일치하는 푸시 권한을 모두 제거하세요.

**Read public repositories**는 Docker Hub 네임스페이스 전체에 대한 풀 권한을 부여합니다. 비공개 저장소, 사용자 지정 관리, 조직 설정에 대한 접근 권한은 부여하지 않습니다. DHI 구독과 변형 사용 자격 같은 제품별 요구 사항은 계속 적용됩니다.

### DHI 및 Scout 호환성 예외

기존 통합을 유지하기 위해 DHI와 Docker Scout에는 연결의 리소스 범위로 완전히 제한되지 않는 접근 권한이 남아 있습니다.

- 이미지 권한을 생략하거나 **Read public repositories**를 선택하지 않은 상태로 두어도, 인증된 연결이 `dhi.io`를 통해 무료 DHI 이미지와 증명을 풀하는 것은 차단되지 않습니다. 이는 리소스 범위 모델에 대한 호환성 예외입니다.
- 연결이 속한 조직 안에서 Docker Scout는 연결에 이미지 권한이 없더라도 `listEnabledRepos` 및 `listBlockedRepos` GraphQL 쿼리와 `ingestImagePackages` 뮤테이션을 허용합니다. 이 쿼리는 Scout에서 활성화되었거나 차단된 저장소를 나열하며, 연결의 저장소 권한 밖에 있는 이름도 포함됩니다. 이 뮤테이션은 이미지의 패키지 인벤토리를 Scout에 씁니다. 이러한 작업은 **Image Pull**이나 **Cloud Connect**만 있어도 사용할 수 있으므로, 이 범위들이 Scout GraphQL API를 읽기 전용으로 만들지는 않습니다. 저장소로 필터링한 이미지 및 취약점 쿼리에는 여전히 저장소 접근 권한이 강제되며, DHI 사용자 지정 변경에는 여전히 해당 저장소에 대한 **Image Push**가 필요합니다.

레지스트리 푸시 접근은 여전히 **Image Push**가 제어합니다. 앞서 설명한 Scout 동작은 레지스트리 푸시 권한을 부여하지 않습니다.

## 규칙 세트 예제

다음 예제는 상황에 맞게 조정할 수 있는 실제로 동작하는 구성입니다. 모든 경우를 다루지는 않으며, 연결을 구성하는 유일한 방법도 아닙니다. 5개의 규칙 세트를 어떻게 배분할지 결정할 때 활용하세요.

규칙 세트 하나로 시작하세요. 브랜치나 권한을 서로 독립적으로 변경해야 할 때 규칙 세트를 추가하세요. 각 예제는 그 자체로 완전한 구성입니다.

### main에서 게시하고 Build Cloud 사용하기

동일한 워크플로에 여러 권한이 필요하고 그 권한을 함께 변경하려는 경우 규칙 세트 하나를 사용하세요.

| 규칙 세트 이름 | 주체 클레임                                 | 리소스와 범위                                                                               |
| :----------- | :-------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| `main`       | `repo:octo-org/octo-repo:ref:refs/heads/main` | **Image Push**가 있는 저장소 `octo-org/octo-repo`, **Cloud Connect**가 있는 Docker Build Cloud |

다른 규칙 세트를 추가하지 않으면 다른 브랜치는 `access denied`를 받습니다.

### 릴리스 브랜치와 main에 서로 다른 접근 권한 부여하기

릴리스 작업은 이미지를 풀하기만 하고 `main`은 이미지를 게시해야 한다면 규칙 세트를 두 개로 나누세요. 그러면 게시 규칙을 편집하지 않고도 릴리스의 접근 권한을 더 엄격하게 제한할 수 있습니다.

| 규칙 세트 이름   | 주체 클레임                                      | 리소스와 범위                                |
| :------------- | :------------------------------------------------- | :-------------------------------------------------- |
| `release-pull` | `repo:octo-org/octo-repo:ref:refs/heads/release-*` | **Image Pull**이 있는 저장소 `octo-org/octo-repo` |
| `main-push`    | `repo:octo-org/octo-repo:ref:refs/heads/main`      | **Image Push**가 있는 저장소 `octo-org/octo-repo` |

이 구성에서는 다음과 같이 동작합니다.

- 이름이 `release-`로 시작하는 브랜치는 이미지를 풀할 수 있습니다.
- `main`의 워크플로는 이미지를 게시할 수 있습니다.
- `feature-x` 같은 다른 브랜치는 `access denied`를 받습니다.

### 넓은 읽기 규칙과 좁은 푸시 규칙 결합하기

GitHub 조직의 모든 저장소가 공개 이미지를 읽을 수 있어야 하지만 한 저장소의 `main`만 게시해야 한다면 서로 겹치는 규칙 세트 두 개를 사용하세요.

| 규칙 세트 이름 | 주체 클레임                                 | 리소스와 범위                                   |
| :----------- | :-------------------------------------------- | :----------------------------------------------------- |
| `main-push`  | `repo:octo-org/octo-repo:ref:refs/heads/main` | **Image Push**가 있는 저장소 `octo-org/octo-repo`    |
| `org-read`   | `repo:octo-org/*`                             | **Read public repositories**가 있는 공개 저장소 |

이 구성에서는 다음과 같이 동작합니다.

- `main`의 워크플로는 두 규칙 세트와 모두 일치하므로 이미지를 게시하고 공개 저장소를 읽을 수 있습니다.
- `octo-org`의 다른 브랜치나 저장소에 있는 워크플로는 `org-read`에만 일치하므로 공개 저장소를 읽을 수 있습니다.
- `org-read`를 삭제하면 공유된 읽기 권한이 제거되고 게시 규칙은 그대로 유지됩니다.

## 다음 단계

- [OIDC 연결 개요](index.md)
- [OIDC 연결 생성 및 관리](create-manage.md)
- [OIDC 연결 문제 해결](troubleshoot.md)
