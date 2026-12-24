<!-- 원문: https://docs.docker.com/compose/trust-model/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose 파일의 신뢰 모델

Docker Compose는 모든 Compose 파일을 신뢰할 수 있는 입력으로 취급합니다. Compose 파일이 상승된 권한, 호스트 파일 시스템 접근, 그 밖의 어떤 구성을 요청하든 Compose는 작성된 대로 적용합니다. `docker run`에 플래그를 직접 전달하는 것과 같은 동작입니다.

즉 로컬 파일 시스템에 있든, Git 저장소에 있든, OCI 레지스트리에 있든 실행하는 모든 Compose 파일은 컨테이너가 호스트와 상호 작용하는 방식을 완전히 제어합니다. 보안 경계는 파일이 어디에서 왔는지가 아니라 작성자를 신뢰하는지에 있습니다.

신뢰를 평가한다는 것은 다음을 묻는 것입니다. 누가 이 파일을 작성했나요? 마지막으로 검토한 뒤에 바뀌었나요? 파일이 요청하는 모든 권한을 이해하고 있나요?

## 의존성 체인

Compose 애플리케이션은 여러 소스를 조합해 만들 수 있습니다. [`include`](../reference/compose-file/include.md) 지시어는 Compose 파일 전체를 가져오고, [`extends`](../reference/compose-file/workload-spec.md#extends)는 다른 파일에 있는 특정 서비스의 구성을 상속합니다. 둘 다 원격 참조를 지원하며 연쇄적으로 이어질 수 있습니다.

```text
Your command
  └─ compose.yaml                                    (local or remote)
       ├─ services, volumes, networks                (direct config)
       ├─ include:
       │    └─ oci://registry.example.com/base:v2   (remote dependency)
       │         └─ services, volumes, networks      (indirect config)
       └─ services:
            └─ app:
                 └─ extends:
                      └─ file: oci://registry.example.com/templates:v1
                           └─ service: webapp        (inherited config)
```

각 수준은 같은 능력을 가집니다. 검사하는 최상위 파일은 안전해 보여도, 중첩된 `include`나 `extends`가 상승된 권한, 호스트 바인드 마운트, 신뢰할 수 없는 이미지를 가진 서비스를 끌어들일 수 있습니다. 이런 의존성은 독립적으로 바뀔 수도 있습니다. 완전히 해석된 출력을 검사하지 않으면 볼 수 없는 중첩된 의존성이 위험한 설정을 끌어들일 수 있습니다.

!!! important "Important"

    구성이 원격 소스를 참조하면 Compose가 경고합니다. 체인의 모든 참조를 이해하지 않은 채로 수락하지 마세요.

## 모범 사례

### 전체 구성 검사하기

해석된 모든 `includes`, `extends`, 병합된 재정의, 보간된 변수를 포함해 Compose가 적용하는 내용을 정확히 보려면 다음을 사용합니다.

```console
$ docker compose config
```

원격 참조의 경우 다음과 같이 합니다.

```console
$ docker compose -f oci://registry.example.com/myapp:latest config
```

`up`이나 `create`를 실행하기 전에 이 출력을 검토하세요. 특히 감사하지 않은 소스에서 온 구성이라면 반드시 검토하세요.

#### 주의해서 볼 필드

Compose 구성은 컨테이너가 호스트와 상호 작용하는 방식을 폭넓게 제어합니다. 다음은 신뢰할 수 없는 작성자가 설정했을 때 보안에 영향을 주는 필드의 목록이며, 전부는 아닙니다.

| 필드 | 효과 |
|-------|--------|
| `privileged` | 컨테이너에 호스트에 대한 전체 접근 권한을 부여합니다. |
| `cap_add` | `SYS_ADMIN`이나 `NET_RAW` 같은 Linux 권한(capability)을 추가합니다. |
| `security_opt` | seccomp와 AppArmor를 포함한 보안 프로파일을 구성합니다. |
| `volumes` / 바인드 마운트 | 호스트 디렉터리를 컨테이너에 마운트합니다. |
| `network_mode: host` | 호스트 네트워크 스택을 공유합니다. |
| `pid: host` | 호스트 PID 네임스페이스를 공유합니다. |
| `devices` | 호스트 장치를 컨테이너에 노출합니다. |
| `image` | 임의의 컨테이너 이미지를 가져와 실행합니다. |
| `env_file`, `label_file`, `secrets`/`configs`(`file:`), `include`, `extends` | 호스트의 파일을 직접, 또는 원격 체크아웃에서 해석된 심볼릭 링크를 통해 읽으며, 구성을 로드하는 동안 그 내용을 드러낼 수 있습니다. |
| `provider` | `up`, `down`, `stop`을 실행할 때 `provider.type`에 지정된 바이너리를 컨테이너 밖의 호스트에서 실행합니다. |

확실하지 않으면 구성을 실행하기 전에 익숙하지 않은 필드의 효과를 찾아보세요.

`volumes`와 마찬가지로 파일 참조 필드는 원격 체크아웃에서 해석된 심볼릭 링크를 포함해 Compose를 실행하는 사용자가 접근할 수 있는 모든 파일을 읽으며, 컨테이너가 시작되기도 전에 그 내용이 `docker compose config` 출력에 나타날 수 있습니다. Compose는 읽기를 프로젝트 디렉터리로 제한하지 않습니다. Compose 프로젝트를 검사하는 데이터가 아니라 실행하는 코드로 취급하세요.

### CI/CD 환경

자동화된 파이프라인은 자격 증명, 클라우드 제공자 토큰, Docker 소켓에 접근할 수 있는 상태로 실행되는 경우가 많으므로 특히 민감합니다.

- 자동화된 파이프라인에서 공개 Compose 구성이나 검증되지 않은 Compose 구성을 참조하지 마세요.
- 업데이트는 일반적인 코드 리뷰 과정을 거치게 하세요.
- 위험을 제한하기 위해 가능하면 읽기 전용 Docker 소켓 마운트를 사용하세요.

### 원격 참조를 다이제스트에 고정하기

태그는 변경할 수 있습니다. 즉 레지스트리에 푸시 권한이 있는 사람은 누구나 태그를 조용히 덮어쓸 수 있으므로, 지난주에 검토한 참조가 오늘은 다른 콘텐츠를 가리킬 수 있습니다.

다이제스트는 변경할 수 없습니다. 태그로 참조하는 대신 다이제스트에 고정하세요.

```yaml
include:
  - oci://registry.example.com/base@sha256:a1b2c3d4...
```

고정된 다이제스트의 업데이트는 모두 코드 변경으로 취급하세요. 참조를 업데이트하기 전에 새 콘텐츠를 검토하세요.

### 기타

- 비공개 레지스트리 사용: 조직이 제어하는 레지스트리에 OCI 아티팩트를 호스팅하세요. 푸시할 수 있는 사람을 제한하세요.
- 전이적 의존성 감사: 최상위 파일뿐 아니라 체인의 모든 원격 `include`와 `extends` 참조를 확인하세요.
- 모든 Compose 확인 프롬프트 검토: 원격 Compose 파일을 로드할 때 Compose는 보간 변수, 환경 값, 원격 include에 대한 확인 프롬프트를 표시합니다. 수락하기 전에 검토하세요.

## 더 읽을거리

- [OCI 아티팩트 애플리케이션](how-tos/oci-artifact.md)
- [프로덕션에서 Compose 사용하기](how-tos/production.md)
- [`include` 레퍼런스](../reference/compose-file/include.md)
- [`extends` 레퍼런스](../reference/compose-file/workload-spec.md#extends)
- [Compose에서 시크릿 관리하기](how-tos/use-secrets.md)
