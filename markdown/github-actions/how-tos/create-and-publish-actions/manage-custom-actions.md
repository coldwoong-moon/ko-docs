<!-- 원문: https://docs.github.com/en/actions/how-tos/create-and-publish-actions/manage-custom-actions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 사용자 지정 액션 관리하기

자체 액션을 만들고 관리하는 방법과 GitHub 커뮤니티에서 공유한 액션을 사용자 지정하는 방법을 알아보세요.

## 액션의 위치 선택하기

다른 사람이 사용할 액션을 개발하는 경우, 액션을 다른 애플리케이션 코드와 함께 묶는 대신 자체 리포지토리에 두는 것이 좋습니다. 이렇게 하면 다른 소프트웨어와 마찬가지로 액션의 버전을 관리하고, 추적하고, 릴리스할 수 있습니다.

액션을 자체 리포지토리에 저장하면 GitHub 커뮤니티가 액션을 더 쉽게 발견할 수 있고, 문제를 수정하고 액션을 확장하는 개발자가 다룰 코드베이스의 범위가 좁아지며, 액션의 버전 관리가 다른 애플리케이션 코드의 버전 관리와 분리됩니다.

다른 사람에게 제공할 계획이 없는 액션을 빌드하는 경우 액션의 파일을 리포지토리의 어떤 위치에든 저장할 수 있습니다. 액션, 워크플로, 애플리케이션 코드를 단일 리포지토리에 결합하려면 액션을 `.github` 디렉터리에 저장하는 것이 좋습니다. 예를 들어 `.github/actions/action-a`와 `.github/actions/action-b`에 저장합니다.

## 다른 플랫폼과의 호환성 보장하기

많은 사람이 GHE.com이나 GitHub Enterprise Server의 사용자 지정 도메인처럼 GitHub.com이 아닌 도메인에서 GitHub에 액세스합니다.

액션이 다른 플랫폼과 호환되도록 하려면 `https://api.github.com` 같은 API URL에 대한 하드 코딩된 참조를 사용하지 마세요. 대신 다음과 같이 할 수 있습니다.

- 환경 변수를 사용합니다([변수 레퍼런스](../../reference/workflows-and-actions/variables.md#default-environment-variables) 참고).

    - REST API의 경우 `GITHUB_API_URL` 환경 변수를 사용합니다.
    - GraphQL의 경우 `GITHUB_GRAPHQL_URL` 환경 변수를 사용합니다.

- 올바른 URL을 자동으로 설정할 수 있는 [`@actions/github`](https://github.com/actions/toolkit/tree/main/packages/github) 같은 툴킷을 사용합니다.

## 액션에 릴리스 관리 사용하기

다른 사람이 사용할 액션을 개발하는 경우, 업데이트를 배포하는 방식을 제어하기 위해 릴리스 관리를 사용하는 것이 좋습니다. 사용자는 액션의 패치 버전에 필요한 중요 수정 사항과 보안 패치가 포함되면서도 기존 워크플로와 계속 호환될 것으로 기대할 수 있습니다. 변경 사항이 호환성에 영향을 줄 때마다 새 주 버전을 릴리스하는 것을 고려해야 합니다.

이 릴리스 관리 방식에서 사용자는 액션의 기본 브랜치를 참조하지 않아야 합니다. 기본 브랜치에는 최신 코드가 들어 있을 가능성이 높아 불안정할 수 있기 때문입니다. 대신 액션을 사용할 때 주 버전을 지정하도록 사용자에게 권장하고, 문제가 발생한 경우에만 더 구체적인 버전을 안내할 수 있습니다.

특정 액션 버전을 사용하려면 사용자는 태그, 커밋의 SHA 또는 릴리스 이름이 지정된 브랜치를 대상으로 하도록 GitHub Actions 워크플로를 구성할 수 있습니다.

### 릴리스 관리에 태그 사용하기

!!! note "Note"

    공급망 공격과 릴리스에 대한 우발적인 변경을 방지하기 위해 변경 불가능한 릴리스를 활성화한 경우에는 대신 [변경 불가능한 릴리스와 태그로 액션 릴리스 관리하기](using-immutable-releases-and-tags-to-manage-your-actions-releases.md)를 참고하세요.

액션 릴리스 관리에는 태그를 사용하는 것이 좋습니다. 이 방식을 사용하면 사용자가 주 버전과 부 버전을 쉽게 구분할 수 있습니다.

1. 릴리스 브랜치(예: `release/v1`)에서 릴리스를 개발하고 검증합니다.
1. 유의적 버전을 사용하는 릴리스 태그(예: `v1.0.1`)로 릴리스를 만듭니다. 자세한 내용은 [리포지토리의 릴리스 관리하기](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)를 참고하세요.
1. 주 버전 태그(예: `v1`)를 현재 릴리스의 Git ref를 가리키도록 옮깁니다. 자세한 내용은 [Git basics - tagging](https://git-scm.com/book/en/v2/Git-Basics-Tagging)을 참고하세요.
1. 액션의 입력을 변경하는 것처럼 기존 워크플로를 중단시키는 변경 사항에는 새 주 버전 태그(예: `v2`)를 도입합니다.

#### 태그 참조 구문

이 예는 사용자가 주 버전 태그를 참조하는 방법을 보여 줍니다.

```yaml
steps:
    - uses: actions/javascript-action@v1
```

이 예는 사용자가 특정 패치 릴리스 태그를 참조하는 방법을 보여 줍니다.

```yaml
steps:
    - uses: actions/javascript-action@v1.0.1
```

### 릴리스 관리에 브랜치 사용하기

릴리스 관리에 브랜치 이름을 사용하려는 경우, 이 예는 이름이 지정된 브랜치를 참조하는 방법을 보여 줍니다.

```yaml
steps:
    - uses: actions/javascript-action@v1-beta
```

### 릴리스 관리에 커밋의 SHA 사용하기

각 Git 커밋에는 고유하고 변경할 수 없는 계산된 SHA 값이 부여됩니다. 삭제되거나 옮겨질 수 있는 태그를 지정하는 것보다 더 신뢰할 수 있으므로, 액션의 사용자는 커밋의 SHA 값에 의존하는 방식을 선호할 수 있습니다. 하지만 이 경우 사용자는 액션에 대한 이후의 업데이트를 받지 못합니다. 축약된 값이 아닌 커밋의 전체 SHA 값을 사용해야 합니다.

```yaml
steps:
    - uses: actions/javascript-action@a824008085750b8e136effc585c3cd6082bd575f
```

## 액션의 README 파일 만들기

사람들이 액션을 사용하는 방법을 배울 수 있도록 README 파일을 만드는 것이 좋습니다. `README.md`에 다음 정보를 포함할 수 있습니다.

- 액션이 하는 일에 대한 자세한 설명
- 필수 입력 및 출력 인수
- 선택적 입력 및 출력 인수
- 액션이 사용하는 시크릿
- 액션이 사용하는 환경 변수
- 워크플로에서 액션을 사용하는 방법의 예
