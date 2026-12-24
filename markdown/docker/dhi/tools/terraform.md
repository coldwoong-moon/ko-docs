<!-- 원문: https://docs.docker.com/dhi/tools/terraform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DHI Terraform 프로바이더 사용하기

[DHI Terraform 프로바이더](https://registry.terraform.io/providers/docker-hardened-images/dhi/latest/docs)를 사용하면 Docker Hardened Image 미러와 사용자 지정을 코드형 인프라로 관리할 수 있습니다.

## 프로바이더 설치 및 구성

Terraform 구성에 프로바이더를 추가합니다.

```hcl
terraform {
  required_providers {
    dhi = {
      source = "docker-hardened-images/dhi"
    }
  }
}

provider "dhi" {
  docker_hub_username = var.docker_username
  docker_hub_password = var.docker_password
  organization        = var.org_name
}
```

프로바이더 블록에 자격 증명을 지정하는 대신 환경 변수를 설정할 수 있습니다.

| 변수 | 설명 |
|----------|-------------|
| `DOCKER_USERNAME` | Docker Hub 사용자 이름 또는 조직 네임스페이스 |
| `DOCKER_PASSWORD` | Docker Hub 비밀번호 또는 개인/조직 액세스 토큰 |
| `DHI_ORG` | 대상 조직 네임스페이스 |

비밀번호 대신 개인 액세스 토큰(PAT)이나 조직 액세스 토큰(OAT)으로 인증할 수 있습니다. OAT를 사용할 때는 다음 권한 범위가 적용됩니다.

- 미러를 나열하려면 읽기(풀) 권한이 필요합니다.
- 미러를 만들거나 삭제하려면 푸시 권한이 필요합니다.

## 자료

### `dhi_mirror`

조직의 미러링된 DHI 저장소를 관리합니다. 작업별 예제는 [Docker Hardened Image 저장소 미러링하기](../how-to/mirror.md)를 참고하세요.

리소스 어트리뷰트의 전체 목록은 [Terraform Registry 문서](https://registry.terraform.io/providers/docker-hardened-images/dhi/latest/docs/resources/mirror)를 참고하세요.

### `dhi_customization`

미러링된 저장소에 적용된 이미지 사용자 지정을 관리합니다. 작업별 예제는 [Docker Hardened Image 사용자 지정하기](../how-to/customize.md)를 참고하세요.

리소스 어트리뷰트의 전체 목록은 [Terraform Registry 문서](https://registry.terraform.io/providers/docker-hardened-images/dhi/latest/docs/resources/customization)를 참고하세요.
