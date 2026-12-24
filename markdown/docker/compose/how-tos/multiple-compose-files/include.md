<!-- 원문: https://docs.docker.com/compose/how-tos/multiple-compose-files/include/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Include

`include`를 사용하면 별도의 `compose.yaml` 파일을 현재 `compose.yaml` 파일에 직접 통합할 수 있습니다. 복잡한 애플리케이션을 하위 Compose 파일로 쉽게 모듈화할 수 있어 애플리케이션 구성을 더 단순하고 명시적으로 만들 수 있습니다.

[`include` 최상위 요소](../../../reference/compose-file/include.md)는 코드를 책임지는 엔지니어링 팀을 구성 파일의 구조에 직접 반영하는 데 도움이 됩니다. [`extends`](extends.md)와 [병합](merge.md)이 가진 상대 경로 문제도 해결합니다.

`include` 섹션에 나열된 각 경로는 상대 경로를 해석하기 위해 자체 프로젝트 디렉터리를 가진 개별 Compose 애플리케이션 모델로 로드됩니다.

포함된 Compose 애플리케이션이 로드되면 모든 자원이 현재 Compose 애플리케이션 모델로 복사됩니다.

!!! note "Note"

    `include`는 재귀적으로 적용되므로, 자체 `include` 섹션을 선언한 Compose 파일을 포함하면 그 파일들도 포함됩니다.

## 예

```yaml
include:
  - my-compose-include.yaml  #with serviceB declared
services:
  serviceA:
    build: .
    depends_on:
      - serviceB #use serviceB directly as if it was declared in this Compose file
```

`my-compose-include.yaml`은 `serviceB`를 관리하며, 여기에는 복제본, 데이터를 검사하는 웹 UI, 격리된 네트워크, 데이터 영속성을 위한 볼륨 등이 자세히 정의되어 있습니다. `serviceB`에 의존하는 애플리케이션은 인프라 세부 사항을 알 필요가 없으며, Compose 파일을 믿고 의존할 수 있는 구성 요소로 사용합니다.

즉 `serviceB`를 관리하는 팀은 의존하는 팀에 영향을 주지 않으면서 자체 데이터베이스 구성 요소를 리팩터링해 추가 서비스를 도입할 수 있습니다. 또한 의존하는 팀은 실행하는 각 Compose 명령에 추가 플래그를 포함할 필요가 없습니다.

```yaml
include:
  - oci://docker.io/username/my-compose-app:latest # use a Compose file stored as an OCI artifact
services:
  serviceA:
    build: .
    depends_on:
      - serviceB 
```

`include`를 사용하면 OCI 아티팩트나 Git 저장소 같은 원격 소스의 Compose 파일을 참조할 수 있습니다. 여기서 `serviceB`는 Docker Hub에 저장된 Compose 파일에 정의되어 있습니다.

## 포함된 Compose 파일에 재정의 사용하기

`include`의 자원이 포함된 Compose 파일의 자원과 충돌하면 Compose가 오류를 보고합니다. 이 규칙은 포함된 Compose 파일의 작성자가 정의한 자원과 예기치 않게 충돌하는 것을 방지합니다. 하지만 포함된 모델을 사용자 지정하고 싶은 상황이 있을 수 있습니다. include 지시어에 재정의 파일을 추가하면 됩니다.

```yaml
include:
  - path : 
      - third-party/compose.yaml
      - override.yaml  # local override for third-party model
```

이 방법의 주된 제한 사항은 include마다 전용 재정의 파일을 유지 관리해야 한다는 점입니다. include가 여러 개인 복잡한 프로젝트에서는 Compose 파일이 많아집니다.

다른 옵션은 `compose.override.yaml` 파일을 사용하는 것입니다. 같은 자원이 선언되면 `include`를 사용하는 파일에서는 충돌이 거부되지만, 다음 예에서 보듯이 전역 Compose 재정의 파일은 병합된 결과 모델을 재정의할 수 있습니다.

기본 `compose.yaml` 파일은 다음과 같습니다.

```yaml
include:
  - team-1/compose.yaml # declare service-1
  - team-2/compose.yaml # declare service-2
```

재정의 `compose.override.yaml` 파일은 다음과 같습니다.

```yaml
services:
  service-1:
    # override included service-1 to enable debugger port
    ports:
      - 2345:2345

  service-2:
    # override included service-2 to use local data folder containing test data
    volumes:
      - ./data:/data
```

이 둘을 함께 사용하면 서드파티의 재사용 가능한 구성 요소를 활용하면서 필요에 맞게 Compose 모델을 조정할 수 있습니다.

## 레퍼런스 정보

[`include` 최상위 요소](../../../reference/compose-file/include.md)
