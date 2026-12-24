<!-- 원문: https://docs.docker.com/ai/gordon/concepts/data-privacy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터 개인정보 보호와 Gordon

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

이 페이지에서는 Gordon이 접근하는 데이터, 데이터가 사용되는 방식, 마련되어 있는 개인정보 보호 조치를 설명합니다.

## Gordon이 접근하는 데이터

Gordon을 사용할 때 접근하는 데이터는 질의와 구성에 따라 달라집니다.

### 로컬 파일

`docker ai` 명령을 사용하면 Gordon이 시스템의 파일과 디렉터리에 접근할 수 있습니다. 작업 디렉터리는 파일 작업의 기본 컨텍스트를 설정합니다.

Docker Desktop의 Gordon 보기에서 특정 파일이나 디렉터리에 관해 질문하면 관련 컨텍스트를 선택하라는 메시지가 표시됩니다.

### 로컬 이미지

Gordon은 Docker Desktop과 통합되어 로컬 이미지 저장소의 모든 이미지를 볼 수 있습니다. 직접 빌드했거나 레지스트리에서 풀한 이미지가 포함됩니다.

### Docker 환경

Gordon은 다음을 포함한 Docker 데몬의 상태에 접근할 수 있습니다.

- 실행 중이거나 중지된 컨테이너
- 컨테이너 로그와 구성
- 이미지와 이미지 레이어
- 볼륨과 네트워크
- 빌드 캐시

## 데이터 보존 정책

Gordon의 데이터 보존은 Docker 구독에 따라 다릅니다.

### Docker Pro, Team, Business

Docker와 Docker의 AI 제공자는 Gordon 세션의 입력이나 출력을 보존하지 않습니다. 사용자의 질의, Gordon의 응답, 처리된 코드나 파일은 저장되지 않습니다. 이는 Docker Pro, Team, Business 구독에 적용됩니다.

### Docker Personal

익명화된 대화 스레드는 서비스 품질을 보장하고 악용을 방지하기 위해 5일 동안 저장됩니다. 개별 질의와 응답은 대화 기록의 일부로 보존됩니다.

### 모든 Docker 구독

데이터는 AI 모델 학습에 절대 사용되지 않으며 제3자와 공유되지 않습니다. Gordon의 백엔드로 전송되는 모든 데이터는 전송 중에 암호화됩니다. Docker의 제3자 AI 제공자는 데이터 무보존 계약에 따라 요청을 처리하며, 사용자의 프롬프트나 Gordon의 응답을 저장하지 않습니다.

## 민감한 데이터 보호

Gordon은 Docker의 오픈 소스 가림 처리 라이브러리인 [portcullis](https://github.com/docker/portcullis)를 사용하여 요청에서 시크릿과 기타 민감한 자료를 자동으로 감지하고 가립니다. 다음을 포함해 약 240개의 패턴을 다룹니다.

- 클라우드 제공자 자격 증명(AWS, GCP, Azure 등)
- API 토큰(GitHub, GitLab, Docker Hub, Slack, OpenAI, Stripe 등)
- PEM 개인 키와 JWT
- 데이터베이스 연결 문자열의 비밀번호
- 결제 카드 번호, IBAN, 미국 사회보장번호

감지된 값은 요청이 처리되기 전에 `[REDACTED]`로 대체됩니다.

## 데이터 보안

데이터는 전송 중 암호화로 보호됩니다. Docker Pro, Team, Business 구독의 경우 영구 저장이 이루어지지 않습니다. Gordon은 요청을 처리하고 데이터를 즉시 폐기합니다.

## 조직의 데이터 정책

Business 구독의 경우 관리자가 Settings Management를 사용하여 조직의 Gordon을 활성화하거나 비활성화할 수 있습니다. Gordon을 활성화하기 전에 조직의 데이터 처리 요구 사항을 검토하세요.

구성에 대한 자세한 내용은 [Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md)를 참고하세요.

## Gordon 비활성화하기

Gordon은 언제든지 비활성화할 수 있습니다.

개인 사용자:

1. Docker Desktop의 Settings를 엽니다.
2. **AI** 섹션으로 이동합니다.
3. **Enable Gordon** 옵션을 선택 해제합니다.
4. **Apply**를 선택합니다.

Business 조직:

관리자는 Settings Management를 사용하여 조직 전체의 Gordon을 비활성화할 수 있습니다. 자세한 내용은 [Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md)를 참고하세요.

## 개인정보 보호 관련 문의

Docker의 개인정보 보호 관행에 관해 궁금한 점이 있으면 다음을 이용하세요.

- [Docker 개인정보처리방침](https://www.docker.com/legal/privacy/)을 검토합니다.
- [Docker 구독 서비스 계약](https://www.docker.com/legal/docker-subscription-service-agreement/)을 읽습니다.
- 구체적인 우려 사항은 Docker 지원팀에 문의합니다.
