<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/ca/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm ca

| 설명 | 루트 CA 표시 및 교체 |
| - | - |
| **사용법** | `docker swarm ca [OPTIONS]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

현재 swarm CA 인증서를 확인하거나 교체합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--ca-cert` |  | 새 클러스터에 사용할 PEM 형식 루트 CA 인증서의 경로 |
| `--ca-key` |  | 새 클러스터에 사용할 PEM 형식 루트 CA 키의 경로 |
| `--cert-expiry` | `2160h0m0s` | 노드 인증서의 유효 기간(ns\|us\|ms\|s\|m\|h) |
| [`-d, --detach`](#detach) |  | 루트 교체가 수렴할 때까지 기다리지 않고 즉시 종료 |
| `--external-ca` |  | 하나 이상의 인증서 서명 엔드포인트 사양 |
| `-q, --quiet` |  | 진행 상황 출력 숨기기 |
| [`--rotate`](#rotate) |  | swarm CA 교체 - 인증서나 키를 제공하지 않으면 새로 생성됨 |

## 예제

옵션 없이 `docker swarm ca` 명령을 실행하면 현재 루트 CA 인증서를 PEM 형식으로 확인할 수 있습니다.

```console
$ docker swarm ca

-----BEGIN CERTIFICATE-----
MIIBazCCARCgAwIBAgIUJPzo67QC7g8Ebg2ansjkZ8CbmaswCgYIKoZIzj0EAwIw
EzERMA8GA1UEAxMIc3dhcm0tY2EwHhcNMTcwNTAzMTcxMDAwWhcNMzcwNDI4MTcx
MDAwWjATMREwDwYDVQQDEwhzd2FybS1jYTBZMBMGByqGSM49AgEGCCqGSM49AwEH
A0IABKL6/C0sihYEb935wVPRA8MqzPLn3jzou0OJRXHsCLcVExigrMdgmLCC+Va4
+sJ+SLVO1eQbvLHH8uuDdF/QOU6jQjBAMA4GA1UdDwEB/wQEAwIBBjAPBgNVHRMB
Af8EBTADAQH/MB0GA1UdDgQWBBSfUy5bjUnBAx/B0GkOBKp91XvxzjAKBggqhkjO
PQQDAgNJADBGAiEAnbvh0puOS5R/qvy1PMHY1iksYKh2acsGLtL/jAIvO4ACIQCi
lIwQqLkJ48SQqCjG1DBTSBsHmMSRT+6mE2My+Z3GKA==
-----END CERTIFICATE-----
```

현재 swarm 루트 CA를 교체하려면 `--rotate` 플래그를 전달합니다(선택적으로 `--ca-cert`를 `--ca-key` 또는 `--external-ca` 매개변수 플래그와 함께 전달).

```console
$ docker swarm ca --rotate
desired root digest: sha256:05da740cf2577a25224c53019e2cce99bcc5ba09664ad6bb2a9425d9ebd1b53e
  rotated TLS certificates:  [=========================>                         ] 1/2 nodes
  rotated CA certificates:   [>                                                  ] 0/2 nodes
```

교체가 완료되면(모든 진행률 표시줄이 완료되면) 이제 현재 CA가 된 인증서가 출력됩니다.

```console
$ docker swarm ca --rotate
desired root digest: sha256:05da740cf2577a25224c53019e2cce99bcc5ba09664ad6bb2a9425d9ebd1b53e
  rotated TLS certificates:  [==================================================>] 2/2 nodes
  rotated CA certificates:   [==================================================>] 2/2 nodes
-----BEGIN CERTIFICATE-----
MIIBazCCARCgAwIBAgIUFynG04h5Rrl4lKyA4/E65tYKg8IwCgYIKoZIzj0EAwIw
EzERMA8GA1UEAxMIc3dhcm0tY2EwHhcNMTcwNTE2MDAxMDAwWhcNMzcwNTExMDAx
MDAwWjATMREwDwYDVQQDEwhzd2FybS1jYTBZMBMGByqGSM49AgEGCCqGSM49AwEH
A0IABC2DuNrIETP7C7lfiEPk39tWaaU0I2RumUP4fX4+3m+87j0DU0CsemUaaOG6
+PxHhGu2VXQ4c9pctPHgf7vWeVajQjBAMA4GA1UdDwEB/wQEAwIBBjAPBgNVHRMB
Af8EBTADAQH/MB0GA1UdDgQWBBSEL02z6mCI3SmMDmITMr12qCRY2jAKBggqhkjO
PQQDAgNJADBGAiEA263Eb52+825EeNQZM0AME+aoH1319Zp9/J5ijILW+6ACIQCg
gyg5u9Iliel99l7SuMhNeLkrU7fXs+Of1nTyyM73ig==
-----END CERTIFICATE-----
```

### 루트 CA 교체(--rotate) {#rotate}

!!! note "Note"

    이전에 Docker UCP로 알려졌던 MKE(Mirantis Kubernetes Engine)는 Swarm을 위한 외부 인증서 관리자 서비스를 제공합니다. MKE에서 Swarm을 실행한다면 CA 인증서를 수동으로 교체해서는 안 됩니다. 대신 인증서를 교체해야 하면 Mirantis 지원팀에 문의하세요.

swarm 매니저 하나 이상이 침해된 경우, 해당 매니저가 더 이상 클러스터의 다른 노드에 연결하거나 다른 노드의 신뢰를 받을 수 없도록 루트 CA를 교체하는 것이 좋습니다.

또는 루트 CA 교체를 사용해 swarm CA의 제어권을 외부 CA에 넘기거나 외부 CA에서 제어권을 되찾을 수 있습니다.

`--rotate` 플래그로 교체를 수행하는 데는 매개변수가 필요하지 않지만, 선택적으로 인증서와 키 또는 인증서와 외부 CA URL을 지정할 수 있으며, 이 경우 자동으로 생성된 인증서/키 쌍 대신 지정한 항목이 사용됩니다.

루트 CA 키는 비밀로 유지해야 하므로, 키를 제공하더라도 CLI나 API로 swarm 정보를 볼 때 표시되지 않습니다.

등록된 모든 노드가 TLS 인증서를 교체할 때까지 루트 CA 교체는 완료되지 않습니다. 적당한 시간 안에 교체가 완료되지 않으면 `docker node ls --format '{{.ID}} {{.Hostname}} {{.Status}} {{.TLSStatus}}'`를 실행하여 다운되었거나 그 밖의 이유로 TLS 인증서를 교체할 수 없는 노드가 있는지 확인해 보세요.

### 분리 모드로 루트 CA 교체 실행하기(--detach) {#detach}

루트 CA 교체를 시작하되, 교체의 완료를 기다리거나 진행 상황을 표시하지 않습니다.
