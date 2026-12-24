<!-- 원문: https://docs.docker.com/scout/deep-dive/data-handling/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout의 데이터 수집과 저장

Docker Scout의 이미지 분석은 분석하는 컨테이너 이미지에서 메타데이터를 수집하는 방식으로 작동합니다. 이 메타데이터는 Docker Scout 플랫폼에 저장됩니다.

## 데이터 전송

이 섹션에서는 Docker Scout가 수집하여 플랫폼으로 보내는 데이터를 설명합니다.

### 이미지 메타데이터

Docker Scout는 다음 이미지 메타데이터를 수집합니다.

- 이미지 생성 타임스탬프
- 이미지 다이제스트
- 이미지가 노출하는 포트
- 환경 변수 이름과 값
- 이미지 레이블의 이름과 값
- 이미지 레이어의 순서
- 하드웨어 아키텍처
- 운영 체제 유형과 버전
- 레지스트리 URL과 유형

이미지 다이제스트는 이미지를 빌드하여 레지스트리에 푸시할 때 이미지의 각 레이어에 대해 생성됩니다. 다이제스트는 레이어 내용의 SHA256 다이제스트입니다. Docker Scout가 다이제스트를 생성하는 것이 아니라 이미지 매니페스트에서 읽습니다.

다이제스트를 자체 비공개 이미지 및 Docker의 공개 이미지 데이터베이스와 대조하여 같은 레이어를 공유하는 이미지를 식별합니다. 레이어를 가장 많이 공유하는 이미지가 현재 분석 중인 이미지와 일치하는 기본 이미지로 간주됩니다.

### SBOM 메타데이터

소프트웨어 자재 명세서(SBOM) 메타데이터는 패키지 유형과 버전을 취약점 데이터와 대조하여 이미지가 영향을 받는지 추론하는 데 사용됩니다. Docker Scout 플랫폼이 보안 권고에서 새로운 CVE나 유출된 시크릿과 같은 기타 위험 요소에 대한 정보를 받으면 이 정보를 SBOM과 상호 참조합니다. 일치하는 항목이 있으면 Docker Scout는 Docker Scout Dashboard와 Docker Desktop 등 Docker Scout 데이터가 표시되는 사용자 인터페이스에 결과를 표시합니다.

Docker Scout는 다음 SBOM 메타데이터를 수집합니다.

- 패키지 URL(PURL)
- 패키지 작성자와 설명
- 라이선스 ID
- 패키지 이름과 네임스페이스
- 패키지 스킴과 크기
- 패키지 유형과 버전
- 이미지 내 파일 경로
- 직접 의존성의 유형
- 총 패키지 수

Docker Scout의 PURL은 [purl-spec](https://github.com/package-url/purl-spec) 명세를 따릅니다. 패키지 정보는 OS 수준 프로그램과 패키지, maven과 npm 같은 애플리케이션 수준 패키지를 포함한 이미지의 내용에서 도출됩니다.

### 환경 메타데이터

[CLI 통합](../integrations/environment/cli.md)을 통해 Docker Scout를 런타임 환경과 통합하면, Docker Scout는 배포에 대한 다음 데이터를 수집합니다.

- Kubernetes 네임스페이스
- 워크로드 이름
- 워크로드 유형(예: DaemonSet)

### 로컬 분석

개발자의 컴퓨터에서 로컬로 분석한 이미지의 경우 Docker Scout는 PURL과 레이어 다이제스트만 전송합니다. 이 데이터는 Docker Scout 플랫폼에 영구적으로 저장되지 않으며 분석을 실행하는 데만 사용됩니다.

### 출처 증명

[출처 증명](../../build/metadata/attestations/slsa-provenance.md)이 있는 이미지의 경우 Docker Scout는 SBOM 외에 다음 데이터를 저장합니다.

- 재료(materials)
- 기본 이미지
- VCS 정보
- Dockerfile

## 데이터 저장

Docker Scout 서비스를 제공하기 위해 데이터는 다음을 사용하여 저장됩니다.

- 미국 동부(US East)에 있는 서버의 Amazon Web Services(AWS)
- 미국 동부(US East)에 있는 서버의 Google Cloud Platform(GCP)

데이터는 Docker Scout의 주요 기능을 제공하기 위해 [docker.com/legal](https://www.docker.com/legal/)에 설명된 절차에 따라 사용됩니다.
