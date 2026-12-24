<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/render | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Render

미리 만들어진 블루프린트로 Render에 Arize Phoenix를 배포합니다.

미리 만들어진 블루프린트로 Arize Phoenix를 [Render](https://render.com/)에 배포할 수 있습니다. 블루프린트는 관리형 PostgreSQL 데이터베이스와 활성화된 인증을 갖춘 공식 Phoenix Docker 이미지를 실행합니다. 이 블루프린트는 Phoenix 저장소의 [`render.yaml`](https://github.com/Arize-ai/phoenix/blob/main/render.yaml)에 정의되어 있으며, 이 파일이 프로비저닝되는 내용의 기준입니다.

## 배포

다음 버튼을 사용해 Phoenix 블루프린트를 Render에 배포하세요.

<a href="https://render.com/deploy?repo=https://github.com/Arize-ai/phoenix" target="_blank">

![Render에 배포](https://render.com/images/deploy-to-render-button.svg)

</a>

서비스가 가동되면 [인증](../features/authentication.md)에 설명된 대로 기본 관리자 계정으로 로그인하세요. 인스턴스를 사용자 지정하려면 [환경 변수](../configuration.md#environment-variables)를 참고하세요.
