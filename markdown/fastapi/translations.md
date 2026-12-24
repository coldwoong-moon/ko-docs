<!-- 원문: https://fastapi.tiangolo.com/translations/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 번역

번역 풀 리퀘스트는 LLM이 만듭니다. 이때 LLM은 FastAPI 팀이 지원 언어별 원어민 커뮤니티와 함께 설계한 프롬프트의 안내를 받습니다.

## 언어별 LLM 프롬프트

언어마다 디렉터리가 하나씩 있습니다: [https://github.com/fastapi/fastapi/tree/master/docs](https://github.com/fastapi/fastapi/tree/master/docs). 그 안에는 해당 언어에 맞춘 프롬프트가 담긴 `llm-prompt.md` 파일이 있습니다.

예를 들어 스페인어 프롬프트는 [`docs/es/llm-prompt.md`](https://github.com/fastapi/fastapi/blob/master/docs/es/llm-prompt.md)에 있습니다.

자신의 언어에서 잘못된 부분을 발견하면, 해당 언어의 그 파일에 있는 프롬프트에 대한 제안을 보내고, 변경 후 다시 생성하고 싶은 특정 페이지를 요청할 수 있습니다.

언어별 LLM 프롬프트에 대한 제안이 담긴 PR은 원어민 한 명 이상의 승인이 필요합니다. 여러분의 도움에 진심으로 감사드립니다!

## 새 언어 요청하기

아직 어떤 페이지도 번역되지 않은 언어의 번역을 요청하고 싶다고 해보겠습니다. 예를 들어 라틴어라고 합시다.

* 첫 단계는 그 언어의 번역 PR을 여러분과 함께 리뷰할 의향이 있는 사람을 2명 더 찾는 것입니다.
* 그 언어를 유지 관리하는 데 헌신할 의향이 있는 사람이 3명 이상 모이면 다음 단계로 넘어갈 수 있습니다.
* 템플릿에 따라 새 Discussion을 만드세요.
* 그 언어를 함께 도울 다른 2명을 태그하고, 돕겠다는 뜻을 댓글로 확인해 달라고 요청하세요.

Discussion에 여러 사람이 모이면 FastAPI 팀이 이를 평가하고 공식 번역으로 지정할 수 있습니다.

그러면 문서가 LLM으로 자동 번역되고, 원어민 팀이 번역을 리뷰하고 LLM 프롬프트를 다듬는 일을 도울 수 있습니다.
