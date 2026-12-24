<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/signatures/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 코드 서명

## 코드 서명이란 무엇인가요?

코드 서명은 Docker 이미지 같은 소프트웨어 아티팩트에 암호화 서명을 적용하여 무결성과 진위성을 검증하는 과정입니다. 이미지에 서명하면 서명한 이후 이미지가 변경되지 않았고 신뢰할 수 있는 출처에서 나왔음을 보장할 수 있습니다.

Docker Hardened Images(DHI)에서는 Sigstore 프로젝트가 개발한 도구인 [Cosign](https://docs.sigstore.dev/)을 사용하여 코드 서명을 수행합니다. Cosign은 컨테이너 이미지에 안전하고 검증 가능한 방식으로 서명할 수 있게 하여 소프트웨어 공급망의 신뢰와 보안을 강화합니다.

## 코드 서명은 왜 중요한가요?

코드 서명은 현대 소프트웨어 개발과 사이버 보안에서 매우 중요한 역할을 합니다.

- 진위성: 신뢰할 수 있는 출처에서 이미지를 만들었음을 검증합니다.
- 무결성: 이미지가 서명된 이후 변조되지 않았음을
    보장합니다.
- 규정 준수: 규제 및 조직의 보안 요구 사항을 충족하는 데 도움이 됩니다.

## Docker Hardened Image 코드 서명

각 DHI는 Cosign을 사용하여 암호화 방식으로 서명되므로, 이미지가 변조되지 않았고 신뢰할 수 있는 출처에서 나왔음을 보장합니다.

## 자체 이미지에 서명해야 하는 이유

Docker Hardened Images는 출처와 무결성을 증명하기 위해 Docker가 서명하지만, DHI를 확장하거나 기본 이미지로 사용하는 애플리케이션 이미지를 빌드한다면 자체 이미지에도 서명해야 합니다.

자체 이미지에 서명하면 다음이 가능합니다.

- 이미지를 자신의 팀이나 파이프라인이 빌드했음을 증명
- 빌드가 푸시된 후 변조되지 않았음을 보장
- SLSA 같은 소프트웨어 공급망 프레임워크 지원
- 배포 워크플로에서 이미지 검증 활성화

이는 이미지를 자주 빌드하고 푸시하는 CI/CD 환경이나, 이미지 출처를 감사할 수 있어야 하는 모든 상황에서 특히 중요합니다.

## 코드 서명을 보고 사용하는 방법

### 서명 보기

Docker Scout나 Cosign을 사용하여 Docker Hardened Image가 서명되었고 신뢰할 수 있는지 검증할 수 있습니다.

서명 메타데이터를 포함하여 이미지에 첨부된 모든 증명의 목록을 표시하려면 다음 명령을 사용합니다.

```console
$ docker scout attest list <image-name>:<tag>
```

!!! note "Note"

    이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python` 대신 `registry://dhi.io/python`을 사용합니다.

특정 서명된 증명(예: SBOM, VEX, 출처 증명)을 검증하려면 다음과 같이 합니다.

```console
$ docker scout attest get \
  --predicate-type <predicate-uri> \
  --verify \
  <image-name>:<tag>
```

!!! note "Note"

    이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python:3.13` 대신 `registry://dhi.io/python:3.13`을 사용합니다.

예를 들면 다음과 같습니다.

```console
$ docker scout attest get \
  --predicate-type https://openvex.dev/ns/v0.2.0 \
  --verify \
  dhi.io/python:3.13
```

유효하면 Docker Scout가 서명을 확인하고, 서명 페이로드와 함께 이미지를 검증하는 동등한 Cosign 명령을 표시합니다.

### 이미지에 서명하기

Docker 이미지에 서명하려면 [Cosign](https://docs.sigstore.dev/)을 사용합니다. `<image-name>:<tag>`를 이미지 이름과 태그로 바꾸세요.

```console
$ cosign sign <image-name>:<tag>
```

이 명령은 OIDC 제공자(GitHub, Google, Microsoft 등)를 통해 인증하라는 메시지를 표시합니다. 인증에 성공하면 Cosign이 수명이 짧은 인증서를 생성하고 이미지에 서명합니다. 서명은 투명성 로그에 저장되고 레지스트리의 이미지와 연결됩니다.
