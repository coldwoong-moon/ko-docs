<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manage-caches | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 캐시 관리하기

워크플로에서 만들어진 종속성 캐시를 모니터링하고, 필터링하고, 삭제할 수 있습니다.

이 문서에서는 GitHub 웹 인터페이스로 캐시를 관리하는 방법을 설명하지만, 다음과 같은 방법으로도 관리할 수 있습니다.

- REST API를 사용합니다. [GitHub Actions 캐시용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/cache)를 참고하세요.
- 명령줄에서 `gh cache` 하위 명령을 사용합니다. [GitHub CLI 문서](https://cli.github.com/manual/gh_cache)를 참고하세요.

## 캐시 항목 보기

웹 인터페이스를 사용해 리포지토리의 캐시 항목 목록을 볼 수 있습니다. 캐시 목록에서 각 캐시가 사용하는 디스크 공간, 캐시가 만들어진 시점, 캐시가 마지막으로 사용된 시점을 확인할 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바의 "Management" 섹션에서 **Caches**를 클릭합니다.
1. 리포지토리의 캐시 항목 목록을 검토합니다.

    - 특정 브랜치에 사용된 캐시 항목을 검색하려면 **Branch** 드롭다운 메뉴를 클릭하고 브랜치를 선택합니다. 캐시 목록에 선택한 브랜치에 사용된 모든 캐시가 표시됩니다.
    - 특정 캐시 키가 있는 캐시 항목을 검색하려면 **Filter caches** 필드에서 `key: key-name` 구문을 사용합니다. 캐시 목록에 해당 키가 사용된 모든 브랜치의 캐시가 표시됩니다.

    ![캐시 항목 목록의 스크린샷.](../../../../github-actions/img/help/repository/actions-cache-entry-list.png.webp)

## 캐시 항목 삭제하기

리포지토리에 대한 `write` 액세스 권한이 있는 사용자는 GitHub 웹 인터페이스를 사용해 캐시 항목을 삭제할 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바의 "Management" 섹션에서 **Caches**를 클릭합니다.
1. 삭제하려는 캐시 항목의 오른쪽에서 ![캐시 삭제](../../../../github-actions/img/octicon-trash.svg){width="16"}를 클릭합니다.

    ![캐시 항목 목록의 스크린샷. 캐시를 삭제하는 데 사용하는 휴지통 아이콘이 진한 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../github-actions/img/help/repository/actions-cache-delete.png.webp)

## 캐시 항목 강제 삭제하기

캐시에는 브랜치 범위 제한이 적용되므로 일부 캐시는 사용 옵션이 제한됩니다. 캐시 범위 제한에 대한 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요. 특정 브랜치로 제한된 캐시가 스토리지 할당량을 많이 사용하면 `default` 브랜치의 캐시가 높은 빈도로 만들어지고 삭제될 수 있습니다.

예를 들어 리포지토리에 새 풀 리퀘스트가 많이 열려 있고, 각각 해당 브랜치로 제한된 자체 캐시를 가지고 있을 수 있습니다. 이러한 캐시가 해당 리포지토리 캐시 스토리지의 대부분을 차지할 수 있습니다. 리포지토리가 최대 캐시 스토리지에 도달하면 캐시 제거 정책은 마지막 액세스 날짜가 가장 오래된 것부터 최근 것의 순서로 캐시를 삭제해 공간을 만듭니다. 이런 일이 발생할 때 캐시 스래싱을 방지하기 위해 캐시 제거 정책보다 더 빠른 주기로 캐시를 삭제하는 워크플로를 설정할 수 있습니다. GitHub CLI를 사용해 특정 브랜치의 캐시를 삭제할 수 있습니다.

다음 예제 워크플로는 풀 리퀘스트가 닫히면 `gh cache`를 사용해 브랜치에서 만든 캐시를 최대 100개까지 삭제합니다.

리포지토리 간 풀 리퀘스트나 포크의 풀 리퀘스트에서 다음 예를 실행하려면 `pull_request_target` 이벤트로 워크플로를 트리거할 수 있습니다. `pull_request_target`을 사용해 워크플로를 트리거하는 경우 염두에 두어야 할 보안 고려 사항이 있습니다. 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#pull_request_target)를 참고하세요.

```yaml
name: Cleanup github runner caches on closed pull requests
on:
  pull_request:
    types:
      - closed

jobs:
  cleanup:
    runs-on: ubuntu-latest
    permissions:
      actions: write
    steps:
      - name: Cleanup
        run: |
          echo "Fetching list of cache keys"
          cacheKeysForPR=$(gh cache list --ref $BRANCH --limit 100 --json id --jq '.[].id')

          ## Setting this to not fail the workflow while deleting cache keys.
          set +e
          echo "Deleting caches..."
          for cacheKey in $cacheKeysForPR
          do
              gh cache delete $cacheKey
          done
          echo "Done"
        env:
          GH_TOKEN: ${{ github.token }}
          GH_REPO: ${{ github.repository }}
          BRANCH: refs/pull/${{ github.event.pull_request.number }}/merge
```

또는 API를 사용해 원하는 주기로 모든 캐시를 자동으로 나열하거나 삭제할 수 있습니다. 자세한 내용은 [GitHub Actions 캐시용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/cache#about-the-cache-in-github-actions)를 참고하세요.
