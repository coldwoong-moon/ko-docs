<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/use-workflow-templates | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 템플릿 사용하기

GitHub는 다양한 언어와 도구를 위한 워크플로 템플릿을 제공합니다.

## 워크플로 템플릿 선택하고 사용하기

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 추천 워크플로 템플릿이 표시됩니다. 사용할 워크플로 템플릿을 찾은 다음 **Configure**를 클릭합니다. 원하는 워크플로 템플릿을 찾기 위해 키워드로 검색하거나 범주로 필터링할 수 있습니다.
1. 워크플로 템플릿에 추가 설정 단계를 설명하는 주석이 있으면 그 단계를 따릅니다.

    프로젝트를 빌드하고 테스트하는 워크플로 템플릿 중 상당수에는 함께 볼 수 있는 안내가 있습니다. 자세한 내용은 [코드 빌드와 테스트](../../tutorials/build-and-test-code/index.md)를 참고하세요.

1. 일부 워크플로 템플릿은 시크릿을 사용합니다. 예를 들어 `${{ secrets.npm_token }}`이 있습니다. 워크플로 템플릿이 시크릿을 사용하면 시크릿 이름에 설명된 값을 리포지토리에 시크릿으로 저장하세요. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](choose-what-workflows-do/use-secrets.md)를 참고하세요.
1. 필요에 따라 추가로 변경합니다. 예를 들어 워크플로가 실행되는 시점을 바꾸기 위해 `on`의 값을 변경할 수 있습니다.
1. **Commit changes...**를 클릭합니다.
1. 커밋 메시지를 작성하고, 기본 브랜치에 직접 커밋할지 풀 리퀘스트를 열지 결정합니다.

## 더 읽을거리

- [지속적 통합](../../get-started/continuous-integration.md)
- [워크플로 실행 관리하기](../manage-workflow-runs/index.md)
- [워크플로 모니터링하기](../monitor-workflows/index.md)

- [GitHub Actions 청구](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
