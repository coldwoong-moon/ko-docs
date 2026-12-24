<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/variables | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 변수

GitHub Actions 워크플로의 변수를 알아봅니다.

## 소개

변수는 민감하지 않은 구성 정보를 저장하고 재사용하는 방법을 제공합니다. 컴파일러 플래그, 사용자 이름, 서버 이름 같은 구성 데이터를 변수로 저장할 수 있습니다. 변수는 워크플로를 실행하는 러너 머신에서 보간됩니다. 액션이나 워크플로 단계에서 실행되는 명령은 변수를 만들고, 읽고, 수정할 수 있습니다.

사용자 지정 변수를 직접 설정하거나 GitHub가 자동으로 설정하는 기본 환경 변수를 사용할 수 있습니다.

사용자 지정 변수는 두 가지 방법으로 설정할 수 있습니다.

- 단일 워크플로에서 사용할 환경 변수를 정의하려면 워크플로 파일에서 `env` 키를 사용합니다. 자세한 내용은 [단일 워크플로의 환경 변수 정의하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md#defining-environment-variables-for-a-single-workflow)를 참고하세요.
- 여러 워크플로에 걸쳐 사용할 구성 변수를 정의하려면 조직, 리포지토리, 환경 수준에서 정의합니다. 조직에서 변수를 만들 때 정책을 사용해 리포지토리별로 접근을 제한할 수 있습니다. 예를 들어 모든 리포지토리에 접근 권한을 주거나, 비공개 리포지토리 또는 지정한 리포지토리 목록으로만 접근을 제한할 수 있습니다. 자세한 내용은 [여러 워크플로의 구성 변수 정의하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md#defining-configuration-variables-for-multiple-workflows)를 참고하세요.

!!! warning "Warning"

    기본적으로 변수는 빌드 출력에 마스킹되지 않은 채 표시됩니다. 비밀번호 같은 민감한 정보에 더 강한 보안이 필요하면 시크릿을 대신 사용하세요. 자세한 내용은 [시크릿](../security/secrets.md)을 참고하세요.

레퍼런스 문서는 [변수 레퍼런스](../../reference/workflows-and-actions/variables.md)를 참고하세요.
