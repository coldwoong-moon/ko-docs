<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/trusted-content/official-images/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 공식 이미지

!!! note "Note"

    Docker는 Docker 공식 이미지(DOI)에 대한 Docker 콘텐츠 신뢰(DCT)를 폐기하고 있습니다. 다른 이미지 서명 및 검증 솔루션([Sigstore](https://www.sigstore.dev/)나 [Notation](https://github.com/notaryproject/notation#readme) 등)으로 전환할 계획을 세우기 시작해야 합니다. Docker는 이 작업에 도움이 되도록 곧 마이그레이션 안내를 게시할 예정입니다. DCT의 완전한 사용 중단 일정은 확정하는 중이며 곧 게시될 예정입니다.

    자세한 내용은 <https://www.docker.com/blog/retiring-docker-content-trust/>를 참고하세요.

Docker, Inc.는 Docker 공식 이미지의 모든 콘텐츠를 검토하고 게시하는 책임을 맡은 전담 팀을 후원합니다. 이 팀은 업스트림 소프트웨어 유지 관리자, 보안 전문가, 더 넓은 Docker 커뮤니티와 협력해 작업합니다.

업스트림 소프트웨어 작성자가 자신의 Docker 공식 이미지를 유지 관리하는 것이 바람직하지만, 엄격한 요구 사항은 아닙니다. Docker 공식 이미지를 만들고 유지 관리하는 일은 협업 과정입니다. 이 과정은 [GitHub에서 공개적으로](https://github.com/docker-library/official-images) 진행되며 참여를 권장합니다. 누구나 의견을 제공하고, 코드에 기여하고, 과정 변경을 제안하고, 새 공식 이미지를 제안할 수도 있습니다.

## Docker 공식 이미지 만들기

개략적으로 말하면 공식 이미지는 일련의 GitHub 풀 리퀘스트 형태의 제안으로 시작합니다. 다음 GitHub 저장소에서 제안 요구 사항을 자세히 설명합니다.

- [GitHub의 Docker 공식 이미지 저장소](https://github.com/docker-library/official-images#readme)
- [Docker 공식 이미지 문서](https://github.com/docker-library/docs#readme)

Docker 공식 이미지 팀은 커뮤니티 기여자의 도움을 받아 각 제안을 공식적으로 검토하고 작성자에게 의견을 제공합니다. 이 초기 검토 과정은 오래 걸릴 수 있으며, 제안이 수락되기까지 여러 차례 의견을 주고받아야 하는 경우가 많습니다.

검토 과정에는 주관적인 고려 사항이 있습니다. 이런 주관적인 문제는 "이 이미지가 일반적으로 유용한가?"라는 기본적인 질문으로 귀결됩니다. 예를 들어 [Python](https://hub.docker.com/_/python/) Docker 공식 이미지는 더 넓은 Python 개발자 커뮤니티에 "일반적으로 유용"하지만, 지난주에 Python으로 작성된 잘 알려지지 않은 텍스트 어드벤처 게임은 그렇지 않습니다.

새 제안이 수락되면 작성자는 이미지와 문서를 최신 상태로 유지하고 사용자 의견에 응답할 책임이 있습니다. Docker는 Docker Hub에서 이미지를 빌드하고 게시할 책임이 있습니다. Docker 공식 이미지의 업데이트는 새 이미지와 같은 풀 리퀘스트 과정을 따르지만, 업데이트의 검토 과정은 더 간소합니다. Docker 공식 이미지 팀은 궁극적으로 모든 변경 사항의 관문 역할을 하며, 이는 일관성, 품질, 보안을 보장하는 데 도움이 됩니다.

## Docker 공식 이미지에 대한 의견 제출하기

모든 Docker 공식 이미지의 문서에는 해당 저장소의 세부 정보를 다루는 **User Feedback** 섹션이 있습니다. 대부분의 경우 공식 이미지의 Dockerfile이 들어 있는 GitHub 저장소에도 활성 이슈 트래커가 있습니다.

Docker 공식 이미지에 대한 일반적인 의견과 지원 질문은 [Docker 커뮤니티 Slack](https://dockr.ly/comm-slack)의 `#general` 채널로 보내세요.

Docker 공식 이미지의 유지 관리자나 기여자로서 도움이나 조언이 필요하다면 [Libera.Chat IRC](https://libera.chat)의 `#docker-library` 채널을 이용하세요.
