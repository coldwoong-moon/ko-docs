<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 아티팩트

데이터를 GitHub Actions 워크플로의 아티팩트로 저장하고 공유하는 방법을 알아봅니다.

## 워크플로 아티팩트 소개

아티팩트는 워크플로 실행 중에 생성된 파일 또는 파일 모음입니다. 아티팩트를 사용하면 작업이 완료된 뒤에도 데이터를 유지하고, 같은 워크플로의 다른 작업과 그 데이터를 공유할 수 있습니다. 예를 들어 워크플로 실행이 끝난 뒤에 빌드와 테스트 출력을 저장하는 데 아티팩트를 사용할 수 있습니다.

GitHub는 빌드 아티팩트를 업로드하고 다운로드하는 데 사용할 수 있는 두 가지 액션인 [upload-artifact](https://github.com/actions/upload-artifact)와 [download-artifact](https://github.com/actions/download-artifact)를 제공합니다.

일반적인 아티팩트는 다음과 같습니다.

- 로그 파일과 코어 덤프
- 테스트 결과, 실패, 스크린샷
- 바이너리 또는 압축 파일
- 스트레스 테스트 성능 출력과 코드 커버리지 결과

## 아티팩트와 종속성 캐싱 비교

아티팩트와 캐싱은 GitHub에 파일을 저장하는 기능을 제공한다는 점에서 비슷하지만, 각 기능의 사용 사례가 다르며 서로 바꿔 사용할 수 없습니다.

- 패키지 관리 시스템이 다운로드한 종속성, 중간 빌드 출력, 다시 생성하는 비용이 큰 다른 파일처럼 워크플로 실행 사이에 자주 바뀌지 않는 파일을 재사용하려면 캐싱을 사용합니다. 이러한 파일을 캐싱하면 워크플로 실행 속도를 높일 수 있지만, 캐시를 사용할 수 없을 때도 작업이 항상 이 파일들을 다시 다운로드하거나 생성할 수 있어야 합니다.
- 빌드된 바이너리나 빌드 로그처럼 작업이 생성한 파일을 저장해 워크플로 실행이 끝난 뒤에 사용하거나 보려는 경우, 또는 워크플로의 작업 사이에 파일을 전달하려는 경우에는 아티팩트를 사용합니다.

종속성 캐싱에 대한 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

## 빌드의 아티팩트 증명 생성하기

아티팩트 증명을 사용하면 빌드하는 소프트웨어에 대해 위조할 수 없는 출처(provenance) 및 무결성 보장을 만들 수 있습니다. 그러면 소프트웨어를 사용하는 사람들이 소프트웨어가 어디에서 어떻게 빌드되었는지 검증할 수 있습니다.

소프트웨어에 대한 아티팩트 증명을 생성하면, 빌드의 출처를 확립하고 다음 정보를 포함하는 암호로 서명된 클레임이 만들어집니다.

- 아티팩트와 연관된 워크플로의 링크
- 아티팩트의 리포지토리, 조직, 환경, 커밋 SHA, 트리거한 이벤트
- 출처를 확립하는 데 사용된 OIDC 토큰의 기타 정보. 자세한 내용은 [OpenID Connect](../security/openid-connect.md)를 참고하세요.

연관된 소프트웨어 자재 명세서(SBOM)를 포함하는 아티팩트 증명을 생성할 수도 있습니다. 빌드에 사용된 오픈 소스 종속성 목록을 빌드와 연결하면 투명성이 확보되고, 소비자가 데이터 보호 표준을 준수할 수 있습니다.

빌드 실행 후에 빌드가 생성한 아티팩트 목록 아래에서 증명에 접근할 수 있습니다.

자세한 내용은 [아티팩트 증명으로 빌드 출처 확립하기](../../how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations.md)를 참고하세요.

## 삭제된 워크플로 실행의 아티팩트

워크플로 실행을 삭제하면 그 실행과 연관된 모든 아티팩트도 스토리지에서 삭제됩니다. 워크플로 실행은 GitHub Actions UI, REST API, GitHub CLI로 삭제할 수 있습니다. [워크플로 실행 삭제하기](../../how-tos/manage-workflow-runs/delete-a-workflow-run.md), [워크플로 실행 삭제](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#delete-a-workflow-run), [gh run delete](https://cli.github.com/manual/gh_run_delete)를 참고하세요.
