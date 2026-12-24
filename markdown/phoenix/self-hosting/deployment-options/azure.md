<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/azure | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Azure

미리 만들어진 ARM 템플릿으로 Azure Container Instances에 Arize Phoenix를 배포합니다.

미리 만들어진 ARM 템플릿으로 Arize Phoenix를 [Azure Container Instances](https://azure.microsoft.com/en-us/products/container-instances)에 배포할 수 있습니다. 템플릿은 Azure Database for PostgreSQL 유연한 서버와 활성화된 인증을 갖춘 공식 Phoenix Docker 이미지를 실행합니다. 이 템플릿은 Phoenix 저장소의 [`azuredeploy.json`](https://github.com/Arize-ai/phoenix/blob/main/azuredeploy.json)에 정의되어 있으며, 이 파일이 프로비저닝되는 내용의 기준입니다.

## 배포

다음 버튼을 사용해 Phoenix 템플릿을 Azure에 배포하세요.

<a href="https://portal.azure.com/#create/Microsoft.Template/uri/https%3A%2F%2Fraw.githubusercontent.com%2FArize-ai%2Fphoenix%2Fmain%2Fazuredeploy.json" target="_blank">

![Azure에 배포](https://aka.ms/deploytoazurebutton)

</a>

!!! warning

    Azure Container Instances는 TLS를 종료하지 않으므로 템플릿은 일반 HTTP를 제공합니다. 프로덕션에서 사용하기 전에 배포 앞에 [Application Gateway](https://azure.microsoft.com/en-us/products/application-gateway) 같은 TLS 프록시를 두세요.

컨테이너 그룹이 실행되면 [인증](../features/authentication.md)에 설명된 대로 배포할 때 선택한 초기 비밀번호를 사용해 기본 관리자 계정으로 로그인하세요. 인스턴스를 사용자 지정하려면 [환경 변수](../configuration.md#environment-variables)를 참고하세요.
