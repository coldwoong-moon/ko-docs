<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/google-cloud-run | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Google Cloud Run

배포 버튼으로 Google Cloud Run에 Arize Phoenix를 배포합니다.

배포 버튼으로 Arize Phoenix를 [Google Cloud Run](https://cloud.google.com/run)에 배포할 수 있습니다. 이 배포는 인증이 활성화된 Phoenix를 실행하며 설정하는 동안 구성 값을 묻습니다. 묻는 항목은 Phoenix 저장소의 [`app.json`](https://github.com/Arize-ai/phoenix/blob/main/app.json)에 정의되어 있으며, 이 파일이 프로비저닝되는 내용의 기준입니다.

## 배포

다음 버튼을 사용해 Phoenix를 Cloud Run에 배포하세요.

<a href="https://deploy.cloud.run/?git_repo=https://github.com/Arize-ai/phoenix" target="_blank">

![Google Cloud에서 실행](https://deploy.cloud.run/button.svg)

</a>

!!! note

    이 버튼은 미리 빌드된 Docker Hub 이미지를 배포하는 대신 Phoenix 저장소를 Cloud Shell에 복제하고 소스에서 이미지를 빌드합니다.

!!! warning

    Cloud Run의 컨테이너 파일 시스템은 임시이므로 새 리비전이 배포되거나 인스턴스가 다시 시작될 때마다 데이터가 사라집니다. 간단한 시험 사용을 넘어서는 경우에는 트레이스가 유지되도록 `PHOENIX_SQL_DATABASE_URL`을 PostgreSQL 인스턴스(예: [Cloud SQL](https://cloud.google.com/sql))로 설정하세요.

서비스가 가동되면 [인증](../features/authentication.md)에 설명된 대로 기본 관리자 계정으로 로그인하세요. 인스턴스를 사용자 지정하려면 [환경 변수](../configuration.md#environment-variables)를 참고하세요.
