<!-- 원문: https://docs.docker.com/build/policies/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 정책으로 빌드 입력 검증하기

Docker로 빌드할 때는 원격 자원을 내려받는 일이 많습니다. Docker 이미지, Git 저장소, 원격 파일, 그 밖의 아티팩트 같은 이러한 외부 의존성을 빌드 입력이라고 합니다.

예를 들면 다음과 같습니다.

- 레지스트리에서 이미지 가져오기
- 소스 코드 저장소 복제하기
- HTTPS로 서버에서 파일 가져오기

빌드 입력을 사용할 때는 내용이 예상한 것과 같은지 검증하는 것이 좋습니다. 한 가지 방법은 Dockerfile의 `ADD` 명령어에 `--checksum` 옵션을 사용하는 것입니다. 원격 자원을 빌드로 가져올 때 SHA256 체크섬을 검증할 수 있습니다.

```dockerfile
ADD --checksum=sha256:c0ff3312345… https://example.com/archive.tar.gz /
```

원격 `archive.tar.gz` 파일이 Dockerfile이 예상하는 체크섬과 일치하지 않으면 빌드가 실패합니다.

체크섬은 내용이 예상과 일치하는지 검증하지만 `ADD` 명령어에만 적용됩니다. 내용이 어디에서 왔는지, 어떻게 만들어졌는지는 전혀 알려 주지 않습니다. 체크섬으로는 "이미지에 서명이 있어야 한다"나 "의존성은 승인된 소스에서 와야 한다" 같은 제약 조건을 강제할 수 없습니다.

빌드 정책은 이 문제를 해결합니다. 모든 빌드 입력을 검증하는 규칙을 정의해, 출처 증명, 승인된 레지스트리, 서명된 Git 태그 같은 요구 사항을 전체 빌드 과정에 걸쳐 강제할 수 있습니다.

## 사전 요구 사항

빌드 정책은 현재 실험적 기능입니다. 시험해 보려면 다음이 필요합니다.

- Buildx 0.31.0 이상 - 버전 확인: `docker buildx version`
- BuildKit 0.27.0 이상 - 확인 방법: `docker buildx inspect --bootstrap`

Docker Desktop을 사용한다면 이 업데이트가 포함된 버전인지 확인하세요.

## 빌드 정책

Buildx 버전 0.31.0에 빌드 정책 지원이 추가되었습니다. 빌드 정책은 Docker 빌드 공급망을 보호하기 위한 규칙이며, 업스트림 침해, 악성 의존성, 빌드 입력의 무단 수정으로부터 보호하는 데 도움이 됩니다.

빌드 정책을 사용하면 프로젝트를 빌드하는 데 사용하는 입력에 다음과 같은 확장된 검증을 강제할 수 있습니다.

- Docker 이미지는 다이제스트 참조를 사용해야 함(태그만으로는 안 됨)
- 이미지에 출처 증명과 cosign 서명이 있어야 함
- Git 태그는 관리자가 PGP 공개 키로 서명한 것이어야 함
- 모든 원격 아티팩트는 HTTPS를 사용하고 검증을 위한 체크섬을 포함해야 함

빌드 정책은 [Open Policy Agent(OPA)](https://www.openpolicyagent.org/)를 위해 만들어진 선언형 정책 언어인 Rego로 정의합니다. 다음 예는 Rego로 작성한 최소한의 빌드 정책을 보여 줍니다.

```rego title="Dockerfile.rego"
package docker

default allow := false

# Allow any local inputs for this build
# For example: a local build context, or a local Dockerfile
allow if input.local

# Allow images, but only if they have provenance attestations
allow if {
    input.image.hasProvenance
}

decision := {"allow": allow}
```

이 정책과 연결된 Dockerfile이 `FROM` 명령어에서 출처 증명이 없는 이미지를 참조하면 정책을 위반하게 되어 빌드가 실패합니다.

## 정책의 동작 방식

`docker buildx build`를 실행하면 Buildx는 다음을 수행합니다.

1. 모든 빌드 입력(이미지, Git 저장소, HTTP 다운로드)을 해석합니다.
2. Dockerfile 이름과 일치하는 정책 파일(예: `Dockerfile.rego`)을 찾습니다.
3. 빌드를 시작하기 전에 각 입력을 정책에 따라 평가합니다.
4. 모든 입력이 정책을 통과한 경우에만 빌드를 진행합니다.

정책은 Rego(Open Policy Agent의 정책 언어)로 작성합니다. Rego 전문가가 될 필요는 없습니다. [소개](intro.md) 튜토리얼에서 필요한 모든 것을 알려 줍니다.

정책 파일은 Dockerfile과 함께 둡니다.

```text
project/
├── Dockerfile
├── Dockerfile.rego
└── src/
```

추가 구성은 필요하지 않습니다. 빌드할 때 Buildx가 정책을 자동으로 찾아 로드합니다.

## 사용 사례

빌드 정책은 Docker 빌드에 보안 요구 사항과 규정 준수 요구 사항을 강제하는 데 도움이 됩니다. 정책이 유용한 일반적인 시나리오는 다음과 같습니다.

### 베이스 이미지 표준 강제하기

모든 프로덕션 Dockerfile이 다이제스트 참조로 지정한 승인된 특정 베이스 이미지를 사용하도록 요구합니다. 개발자가 보안 팀의 검토를 거치지 않은 임의의 이미지를 사용하는 것을 막습니다.

### 서드파티 의존성 검증하기

빌드가 인터넷에서 파일, 라이브러리, 도구를 내려받을 때 신뢰할 수 있는 소스에서 왔는지, 예상한 체크섬이나 서명과 일치하는지 검증합니다. 이를 통해 업스트림 의존성이 침해되는 공급망 공격으로부터 보호합니다.

### 서명된 릴리스 보장하기

모든 의존성에 신뢰할 수 있는 당사자의 유효한 서명이 있도록 요구합니다.

- 빌드에서 복제하는 Git 저장소의 GPG 서명 확인하기
- Sigstore로 출처 증명 서명 검증하기

### 규정 준수 요구 사항 충족하기

일부 규제 체계는 빌드 입력을 검증한다는 증거를 요구합니다. 빌드 정책은 보안 표준에 따라 의존성을 확인하고 있음을 보여 주는 감사 가능한 선언형 방법을 제공합니다.

### 개발 규칙과 프로덕션 규칙 분리하기

개발 중에는 더 많은 유연성을 허용하면서 프로덕션 빌드에는 더 엄격한 검증을 적용합니다. 같은 정책 파일에 빌드 컨텍스트나 타깃에 따른 조건부 규칙을 넣을 수 있습니다.

## 시작하기

정책을 작성할 준비가 되었나요? [소개](intro.md) 튜토리얼에서는 첫 번째 정책을 만드는 과정을 안내하고 필요한 Rego 기초를 알려 줍니다.

실용적인 사용 안내는 [빌드 정책 사용하기](usage.md)를 참고하세요.

복사해서 수정할 수 있는 실용적인 예는 [정책 예](examples.md) 라이브러리를 참고하세요.
