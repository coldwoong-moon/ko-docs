<!-- 원문: https://arize.com/docs/phoenix/evaluation/concepts-evals/evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가자

평가자의 정의와 유형. Score 추상화.

본질적으로 평가자는 Score를 반환하는 모든 것입니다. 평가자는 크게 두 범주로 나눌 수 있습니다.

* LLM 기반: 모델이 판단을 수행하는 평가자. 모델은 레이블을 설명과 함께 반환하는 언어 모델(`LLM`)이거나 결정 모델(`DecisionModel`)일 수 있습니다.

    * 예: 충실도, 검색 관련성

* 코드: 결정적 과정이나 휴리스틱 계산을 사용하는 평가자.

    * 예: 정확한 일치, BLEU, 정밀도

## 점수

* 모든 점수에는 다음 속성이 있습니다.

    * name: 사람이 읽기 쉬운 점수/평가자 이름.
    * kind: 평가 신호의 출처(llm, code, human)
    * direction: 최적화 방향. 높은 점수가 좋은지 나쁜지를 나타냅니다

* 점수에는 다음 속성 중 일부가 있을 수도 있습니다.

    * score: 수치 점수
    * label: 범주형 결과(예: "good", "bad" 또는 다른 레이블).
    * explanation: 결과에 대한 간단한 근거나 이유. 평가자가 언어 모델을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다.
    * metadata: 모델 세부 정보, 레이블 확률과 선택적 신뢰도(둘 다 결정 모델의 경우), 중간 점수, 실행 정보 같은 임의의 추가 컨텍스트.

## 평가자의 속성

모든 phoenix-evals `Evaluators`에는 다음 속성이 있습니다.

* 단일 레코드나 예제를 평가하는 동기 및 비동기 evaluate 메서드
* 단일 레코드 평가는 `Score` 객체의 리스트를 반환합니다. 이 리스트의 길이는 1인 경우가 많지만(예: `exact_match`), 일부 평가자는 여러 점수를 반환합니다(예: 정밀도-재현율).
* 실행에 필요한 입력을 설명하는, 확인할 수 있는 `input_schema`.
* 평가자는 임의의 `eval_input` 페이로드와, 입력을 필요한 형태로 매핑/변환하는 선택적 `input_mapping`을 받습니다.

## 다음 단계

- [SDK 평가자](../how-to-evals.md): Python이나 TypeScript로 평가자를 작성하고 실행합니다.
- [LLM as a judge](llm-as-a-judge.md): 모델이 애플리케이션의 출력을 판단하는 방식입니다.
