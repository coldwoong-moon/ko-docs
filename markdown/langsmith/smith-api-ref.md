<!-- 원문: https://docs.langchain.com/langsmith/smith-api-ref | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith API 레퍼런스

LangSmith REST API는 추적, 데이터셋, 실험, 주석 및 기타 LangSmith 플랫폼 기능에 대한 프로그래밍 방식 접근을 제공합니다.

LangSmith REST API는 추적, 데이터셋, 실험, 주석 등을 포함한 LangSmith 플랫폼 기능에 대한 프로그래밍 방식 접근을 제공합니다.

사이드바의 **LangSmith REST API** 절에서 전체 API 레퍼런스를 살펴보세요.

## 인증

각 요청에 `X-Api-Key` 헤더를 전달합니다. 값은 유효한 [LangSmith API 키](create-account-api-key.md)여야 합니다.

```shell
curl --request GET \
  --url https://api.smith.langchain.com/api/v1/workspaces \
  --header 'X-Api-Key: LANGSMITH_API_KEY'
```
