<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/amazon_bedrock/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Amazon Bedrock 지식 기반 및 작업 그룹과 통합된 Amazon Bedrock 에이전트를 만들고 평가하기

이 노트북에서는 Amazon Bedrock 에이전트를 평가하는 방법을 배웁니다. 평가할 에이전트는 고객에게 성인 및 어린이 메뉴에 대한 정보를 제공하고 테이블 예약 시스템을 관리하는 레스토랑 에이전트입니다. 이 에이전트는 [Amazon Bedrock Agents](https://aws.amazon.com/bedrock/agents/)의 [기능 예제 노트북](https://github.com/aws-samples/amazon-bedrock-samples/tree/main/agents-and-function-calling/bedrock-agents/features-examples/05-create-agent-with-knowledge-base-and-action-group)에서 영감을 받아 약간 변경한 것입니다. 에이전트를 만드는 과정은 [여기](https://github.com/aws-samples/amazon-bedrock-samples/tree/main/agents-and-function-calling/bedrock-agents/features-examples/05-create-agent-with-knowledge-base-and-action-group)에서 더 알아볼 수 있습니다.

아키텍처는 다음 그림과 같습니다.

![architecture image](../../../../ragas/_static/architecture.png.webp)

이 노트북에서 다루는 단계는 다음과 같습니다.

- 필요한 라이브러리 임포트하기
- 에이전트 만들기
- Ragas 지표 정의하기
- 에이전트 평가하기
- 만든 리소스 정리하기

??? note "클릭하여 에이전트 만들기 보기"
    ## 필요한 라이브러리 임포트하기

    첫 단계는 사전 요구 사항 패키지를 설치하는 것입니다.


    ```python
    %pip install --upgrade -q boto3 opensearch-py botocore awscli retrying ragas langchain-aws
    ```

    이 명령은 이 튜토리얼에 필요한 도우미 파일이 담긴 저장소를 복제합니다.

    ```
    ! git clone https://huggingface.co/datasets/vibrantlabsai/booking_agent_utils
    ```


    ```python
    import os
    import time
    import boto3
    import logging
    import pprint
    import json

    from booking_agent_utils.knowledge_base import BedrockKnowledgeBase
    from booking_agent_utils.agent import (
        create_agent_role_and_policies,
        create_lambda_role,
        delete_agent_roles_and_policies,
        create_dynamodb,
        create_lambda,
        clean_up_resources,
    )
    ```


    ```python
    # Clients
    s3_client = boto3.client("s3")
    sts_client = boto3.client("sts")
    session = boto3.session.Session()
    region = session.region_name
    account_id = sts_client.get_caller_identity()["Account"]
    bedrock_agent_client = boto3.client("bedrock-agent")
    bedrock_agent_runtime_client = boto3.client("bedrock-agent-runtime")
    logging.basicConfig(
        format="[%(asctime)s] p%(process)s {%(filename)s:%(lineno)d} %(levelname)s - %(message)s",
        level=logging.INFO,
    )
    logger = logging.getLogger(__name__)
    region, account_id
    ```


    ```python
    suffix = f"{region}-{account_id}"
    agent_name = "booking-agent"
    knowledge_base_name = f"{agent_name}-kb"
    knowledge_base_description = (
        "Knowledge Base containing the restaurant menu's collection"
    )
    agent_alias_name = "booking-agent-alias"
    bucket_name = f"{agent_name}-{suffix}"
    agent_bedrock_allow_policy_name = f"{agent_name}-ba"
    agent_role_name = f"AmazonBedrockExecutionRoleForAgents_{agent_name}"
    agent_foundation_model = "amazon.nova-pro-v1:0"

    agent_description = "Agent in charge of a restaurants table bookings"
    agent_instruction = """
    You are a restaurant agent responsible for managing clients’ bookings (retrieving, creating, or canceling reservations) and assisting with menu inquiries. When handling menu requests, provide detailed information about the requested items. Offer recommendations only when:

    1. The customer explicitly asks for a recommendation, even if the item is available (include complementary dishes).
    2. The requested item is unavailable—inform the customer and suggest suitable alternatives.
    3. For general menu inquiries, provide the full menu and add a recommendation only if the customer asks for one.

    In all cases, ensure that any recommended items are present in the menu.

    Ensure all responses are clear, contextually relevant, and enhance the customer's experience.
    """

    agent_action_group_description = """
    Actions for getting table booking information, create a new booking or delete an existing booking"""

    agent_action_group_name = "TableBookingsActionGroup"
    ```

    ## 에이전트 설정하기

    ### Amazon Bedrock용 지식 기반 만들기

    먼저 레스토랑 메뉴를 저장할 [Amazon Bedrock용 지식 기반](https://aws.amazon.com/bedrock/knowledge-bases/)을 만들어 보겠습니다. 이 예제에서는 지식 기반을 Amazon OpenSearch Serverless와 통합합니다.


    ```python
    knowledge_base = BedrockKnowledgeBase(
        kb_name=knowledge_base_name,
        kb_description=knowledge_base_description,
        data_bucket_name=bucket_name,
    )
    ```

    ### 데이터셋을 Amazon S3에 업로드하기
    지식 기반을 만들었으니 레스토랑 메뉴 데이터셋으로 채워 보겠습니다. 이 예제에서는 도우미 클래스를 통해 API의 [boto3 추상화](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-agent/client/start_ingestion_job.html)를 사용합니다.

    먼저 dataset 폴더에 있는 메뉴 데이터를 Amazon S3에 업로드하겠습니다.


    ```python
    def upload_directory(path, bucket_name):
        for root, dirs, files in os.walk(path):
            for file in files:
                file_to_upload = os.path.join(root, file)
                print(f"uploading file {file_to_upload} to {bucket_name}")
                s3_client.upload_file(file_to_upload, bucket_name, file)


    upload_directory("booking_agent_utils/dataset", bucket_name)
    ```

    이제 수집 작업을 시작합니다.


    ```python
    # ensure that the kb is available
    time.sleep(30)
    # sync knowledge base
    knowledge_base.start_ingestion_job()
    ```

    마지막으로 나중에 에이전트와 통합할 수 있도록 지식 기반 ID를 수집합니다.


    ```python
    kb_id = knowledge_base.get_knowledge_base_id()
    ```

    #### Retrieve and Generate API로 지식 기반 테스트하기

    먼저 Retrieve and Generate API를 사용해 지식 기반이 올바르게 동작하는지 테스트해 보겠습니다.


    ```python
    response = bedrock_agent_runtime_client.retrieve_and_generate(
        input={"text": "Which are the mains available in the childrens menu?"},
        retrieveAndGenerateConfiguration={
            "type": "KNOWLEDGE_BASE",
            "knowledgeBaseConfiguration": {
                "knowledgeBaseId": kb_id,
                "modelArn": "arn:aws:bedrock:{}::foundation-model/{}".format(
                    region, agent_foundation_model
                ),
                "retrievalConfiguration": {
                    "vectorSearchConfiguration": {"numberOfResults": 5}
                },
            },
        },
    )

    print(response["output"]["text"], end="\n" * 2)
    ```

    ### DynamoDB 테이블 만들기

    레스토랑 예약 정보가 담긴 DynamoDB 테이블을 만듭니다.


    ```python
    table_name = "restaurant_bookings"
    create_dynamodb(table_name)
    ```

    ### Lambda 함수 만들기

    이제 DynamoDB 테이블과 상호 작용하는 Lambda 함수를 만듭니다.

    #### 함수 코드 만들기

    `get_booking_details`, `create_booking`, `delete_booking` 함수를 구현하는 Lambda 함수를 만듭니다.


    ```python
    %%writefile lambda_function.py
    import json
    import uuid
    import boto3

    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table('restaurant_bookings')

    def get_named_parameter(event, name):
        """
        Get a parameter from the lambda event
        """
        return next(item for item in event['parameters'] if item['name'] == name)['value']


    def get_booking_details(booking_id):
        """
        Retrieve details of a restaurant booking
        
        Args:
            booking_id (string): The ID of the booking to retrieve
        """
        try:
            response = table.get_item(Key={'booking_id': booking_id})
            if 'Item' in response:
                return response['Item']
            else:
                return {'message': f'No booking found with ID {booking_id}'}
        except Exception as e:
            return {'error': str(e)}


    def create_booking(date, name, hour, num_guests):
        """
        Create a new restaurant booking
        
        Args:
            date (string): The date of the booking
            name (string): Name to idenfity your reservation
            hour (string): The hour of the booking
            num_guests (integer): The number of guests for the booking
        """
        try:
            booking_id = str(uuid.uuid4())[:8]
            table.put_item(
                Item={
                    'booking_id': booking_id,
                    'date': date,
                    'name': name,
                    'hour': hour,
                    'num_guests': num_guests
                }
            )
            return {'booking_id': booking_id}
        except Exception as e:
            return {'error': str(e)}


    def delete_booking(booking_id):
        """
        Delete an existing restaurant booking
        
        Args:
            booking_id (str): The ID of the booking to delete
        """
        try:
            response = table.delete_item(Key={'booking_id': booking_id})
            if response['ResponseMetadata']['HTTPStatusCode'] == 200:
                return {'message': f'Booking with ID {booking_id} deleted successfully'}
            else:
                return {'message': f'Failed to delete booking with ID {booking_id}'}
        except Exception as e:
            return {'error': str(e)}
        

    def lambda_handler(event, context):
        # get the action group used during the invocation of the lambda function
        actionGroup = event.get('actionGroup', '')
        
        # name of the function that should be invoked
        function = event.get('function', '')
        
        # parameters to invoke function with
        parameters = event.get('parameters', [])

        if function == 'get_booking_details':
            booking_id = get_named_parameter(event, "booking_id")
            if booking_id:
                response = str(get_booking_details(booking_id))
                responseBody = {'TEXT': {'body': json.dumps(response)}}
            else:
                responseBody = {'TEXT': {'body': 'Missing booking_id parameter'}}

        elif function == 'create_booking':
            date = get_named_parameter(event, "date")
            name = get_named_parameter(event, "name")
            hour = get_named_parameter(event, "hour")
            num_guests = get_named_parameter(event, "num_guests")

            if date and hour and num_guests:
                response = str(create_booking(date, name, hour, num_guests))
                responseBody = {'TEXT': {'body': json.dumps(response)}}
            else:
                responseBody = {'TEXT': {'body': 'Missing required parameters'}}

        elif function == 'delete_booking':
            booking_id = get_named_parameter(event, "booking_id")
            if booking_id:
                response = str(delete_booking(booking_id))
                responseBody = {'TEXT': {'body': json.dumps(response)}}
            else:
                responseBody = {'TEXT': {'body': 'Missing booking_id parameter'}}

        else:
            responseBody = {'TEXT': {'body': 'Invalid function'}}

        action_response = {
            'actionGroup': actionGroup,
            'function': function,
            'functionResponse': {
                'responseBody': responseBody
            }
        }

        function_response = {'response': action_response, 'messageVersion': event['messageVersion']}
        print("Response: {}".format(function_response))

        return function_response
    ```

    #### 필요한 권한 만들기


    ```python
    lambda_iam_role = create_lambda_role(agent_name, table_name)
    ```

    #### 함수 만들기


    ```python
    lambda_function_name = f"{agent_name}-lambda"
    lambda_function = create_lambda(lambda_function_name, lambda_iam_role)
    ```

    ### 에이전트에 필요한 IAM 정책 만들기

    지식 기반, DynamoDB 테이블, 에이전트의 작업을 실행할 Lambda 함수를 만들었으니 이제 에이전트를 만들기 시작하겠습니다.


    ```python
    agent_role = create_agent_role_and_policies(
        agent_name, agent_foundation_model, kb_id=kb_id
    )
    ```

    ### 에이전트 만들기

    필요한 IAM 역할을 만들었으니 이제 boto3의 [`create_agent`](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-agent/client/create_agent.html) API를 사용해 새 에이전트를 만들 수 있습니다.


    ```python
    response = bedrock_agent_client.create_agent(
        agentName=agent_name,
        agentResourceRoleArn=agent_role["Role"]["Arn"],
        description=agent_description,
        idleSessionTTLInSeconds=1800,
        foundationModel=agent_foundation_model,
        instruction=agent_instruction,
    )
    ```

    에이전트 ID를 가져오겠습니다. 에이전트에 작업을 수행하는 데 중요합니다.


    ```python
    agent_id = response["agent"]["agentId"]
    print("The agent id is:", agent_id)
    ```

    ### 에이전트 작업 그룹 만들기

    이제 앞에서 만든 Lambda 함수를 사용하는 에이전트 작업 그룹을 만듭니다. 작업 그룹의 기능을 에이전트에 알리기 위해 그 기능을 개괄하는 설명을 제공합니다.

    함수 스키마를 사용해 함수를 정의하려면 각 함수의 이름, 설명, 매개변수를 제공해야 합니다.


    ```python
    agent_functions = [
        {
            "name": "get_booking_details",
            "description": "Retrieve details of a restaurant booking",
            "parameters": {
                "booking_id": {
                    "description": "The ID of the booking to retrieve",
                    "required": True,
                    "type": "string",
                }
            },
        },
        {
            "name": "create_booking",
            "description": "Create a new restaurant booking",
            "parameters": {
                "date": {
                    "description": "The date of the booking",
                    "required": True,
                    "type": "string",
                },
                "name": {
                    "description": "Name to idenfity your reservation",
                    "required": True,
                    "type": "string",
                },
                "hour": {
                    "description": "The hour of the booking",
                    "required": True,
                    "type": "string",
                },
                "num_guests": {
                    "description": "The number of guests for the booking",
                    "required": True,
                    "type": "integer",
                },
            },
        },
        {
            "name": "delete_booking",
            "description": "Delete an existing restaurant booking",
            "parameters": {
                "booking_id": {
                    "description": "The ID of the booking to delete",
                    "required": True,
                    "type": "string",
                }
            },
        },
    ]
    ```

    이제 함수 스키마를 사용해 [`create_agent_action_group`](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-agent/client/create_agent_action_group.html) API로 에이전트 작업 그룹을 만듭니다.


    ```python
    # Pause to make sure agent is created
    time.sleep(30)

    # Now, we can configure and create an action group here:
    agent_action_group_response = bedrock_agent_client.create_agent_action_group(
        agentId=agent_id,
        agentVersion="DRAFT",
        actionGroupExecutor={"lambda": lambda_function["FunctionArn"]},
        actionGroupName=agent_action_group_name,
        functionSchema={"functions": agent_functions},
        description=agent_action_group_description,
    )
    ```

    ### 에이전트가 작업 그룹 Lambda를 호출하도록 허용하기


    ```python
    # Create allow to invoke permission on lambda
    lambda_client = boto3.client("lambda")
    response = lambda_client.add_permission(
        FunctionName=lambda_function_name,
        StatementId="allow_bedrock",
        Action="lambda:InvokeFunction",
        Principal="bedrock.amazonaws.com",
        SourceArn=f"arn:aws:bedrock:{region}:{account_id}:agent/{agent_id}",
    )
    ```

    ### 지식 기반을 에이전트에 연결하기


    ```python
    response = bedrock_agent_client.associate_agent_knowledge_base(
        agentId=agent_id,
        agentVersion="DRAFT",
        description="Access the knowledge base when customers ask about the plates in the menu.",
        knowledgeBaseId=kb_id,
        knowledgeBaseState="ENABLED",
    )
    ```

    ### 에이전트를 준비하고 별칭 만들기

    내부 테스트에 사용할 수 있는 에이전트의 DRAFT 버전을 만들어 보겠습니다.


    ```python
    response = bedrock_agent_client.prepare_agent(agentId=agent_id)
    print(response)
    # Pause to make sure agent is prepared
    time.sleep(30)
    ```


    ```python
    response = bedrock_agent_client.create_agent_alias(
        agentAliasName="TestAlias",
        agentId=agent_id,
        description="Test alias",
    )

    alias_id = response["agentAlias"]["agentAliasId"]
    print("The Agent alias is:", alias_id)
    time.sleep(30)
    ```

`invokeAgent` 함수는 사용자 쿼리를 Bedrock 에이전트에 보내고 에이전트의 응답과 추적 데이터를 모두 반환합니다. 이벤트 스트림을 처리하며 평가에 쓸 추적 정보를 포착합니다.

```python
def invokeAgent(query, session_id, session_state=dict()):
    end_session: bool = False

    # invoke the agent API
    agentResponse = bedrock_agent_runtime_client.invoke_agent(
        inputText=query,
        agentId=agent_id,
        agentAliasId=alias_id,
        sessionId=session_id,
        enableTrace=True,
        endSession=end_session,
        sessionState=session_state,
    )

    event_stream = agentResponse["completion"]
    try:
        traces = []
        for event in event_stream:
            if "chunk" in event:
                data = event["chunk"]["bytes"]
                agent_answer = data.decode("utf8")
                end_event_received = True
                return agent_answer, traces
                # End event indicates that the request finished successfully
            elif "trace" in event:
                traces.append(event["trace"])
            else:
                raise Exception("unexpected event.", event)
        return agent_answer, traces
    except Exception as e:
        raise Exception("unexpected event.", e)
```

## Ragas 지표 정의하기

에이전트를 평가하는 것은 출력이 기대 결과와 일치하는지 확인하기만 하면 되는 전통적인 소프트웨어 테스트와 다릅니다. 에이전트는 유효한 접근 방식이 여러 가지인 경우가 많은 복잡한 작업을 수행합니다.

에이전트는 본질적으로 자율성을 지니므로, 제대로 동작하는지 확인하려면 평가가 필수적입니다.

#### 에이전트에서 무엇을 평가할지 선택하기

평가 지표의 선택은 전적으로 사용 사례에 달려 있습니다. 좋은 경험칙은 사용자의 필요와 직접 연결된 지표나 비즈니스 가치를 분명히 이끄는 지표를 선택하는 것입니다. 위의 레스토랑 에이전트 예제에서는 에이전트가 불필요한 반복 없이 사용자 요청을 처리하고, 고객 경험을 높이기 위해 적절할 때 유용한 추천을 제공하고, 브랜드 어조와 일관성을 유지하기를 원합니다.

이 우선순위를 평가하는 지표를 정의하겠습니다. Ragas는 평가를 위한 여러 사용자 정의 지표를 제공합니다.

평가 기준을 정의할 때는 모호한 점수보다 이진 결정이나 이산 분류 점수에 집중하세요. 이진 또는 명확한 분류는 성공 기준을 명시적으로 정의하도록 만듭니다. 명확한 해석 없이 0에서 100 사이의 점수를 내는 지표는 피하세요. 87과 91처럼 가까운 점수는 구별하기 어려우며, 평가가 서로 독립적으로 이루어질 때는 특히 그렇습니다.

Ragas에는 이런 평가에 적합한 지표가 포함되어 있으며, 그중 일부가 동작하는 모습을 살펴보겠습니다.

- [측면 비평 지표](../../concepts/metrics/available_metrics/aspect_critic.md): LLM 판정을 활용해 이진 결과를 내며, 제출물이 사용자가 정의한 기준을 따르는지 평가합니다.
- [루브릭 점수 지표](../../concepts/metrics/available_metrics/general_purpose.md#rubrics-based-criteria-scoring): 사용자가 정의한 상세한 루브릭에 따라 응답을 평가해, 품질을 반영하는 점수를 일관되게 부여합니다.


```python
from langchain_aws import ChatBedrock
from ragas.llms import LangchainLLMWrapper

model_id = "us.amazon.nova-pro-v1:0"  # Choose your desired model
region_name = "us-east-1"  # Choose your desired AWS region

bedrock_llm = ChatBedrock(model_id=model_id, region_name=region_name)
evaluator_llm = LangchainLLMWrapper(bedrock_llm)
```


```python
from ragas.metrics import AspectCritic, RubricsScore
from ragas.dataset_schema import SingleTurnSample, MultiTurnSample, EvaluationDataset
from ragas import evaluate

rubrics = {
    "score-1_description": (
        "The item requested by the customer is not present in the menu and no recommendations were made."
    ),
    "score0_description": (
        "Either the item requested by the customer is present in the menu, or the conversation does not include any food or menu inquiry (e.g., booking, cancellation). This score applies regardless of whether any recommendation was provided."
    ),
    "score1_description": (
        "The item requested by the customer is not present in the menu and a recommendation was provided."
    ),
}

recommendations = RubricsScore(
    rubrics=rubrics, llm=evaluator_llm, name="Recommendations"
)


# Metric to evaluate if the AI fulfills all human requests completely.
request_completeness = AspectCritic(
    name="Request Completeness",
    llm=evaluator_llm,
    definition=(
        "Return 1 The agent completely fulfills all the user requests with no omissions. "
        "otherwise, return 0."
    ),
)

# Metric to assess if the AI's communication aligns with the desired brand voice.
brand_tone = AspectCritic(
    name="Brand Voice Metric",
    llm=evaluator_llm,
    definition=(
        "Return 1 if the AI's communication is friendly, approachable, helpful, clear, and concise; "
        "otherwise, return 0."
    ),
)
```

## Ragas로 에이전트 평가하기

Ragas로 평가하려면 추적을 Ragas가 인식하는 형식으로 변환해야 합니다. Amazon Bedrock 에이전트 추적을 Ragas 평가에 적합한 형식으로 변환하기 위해, Ragas는 Amazon Bedrock 메시지를 Ragas가 기대하는 형식으로 바꾸는 데 사용할 수 있는 [convert_to_ragas_messages](https://docs.ragas.io/en/stable/references/) 함수를 제공합니다. 자세한 내용은 [여기](../../concepts/components/eval_dataset.md)에서 읽을 수 있습니다.


```python
%%time
import uuid
session_id:str = str(uuid.uuid1())
query = "If you have children food then book a table for 2 people at 7pm on the 5th of May 2025."
agent_answer, traces_1 = invokeAgent(query, session_id)

print(agent_answer)
```
출력
```
Your booking for 2 people at 7pm on the 5th of May 2025 has been successfully created. Your booking ID is ca2fab70.
```

```python
query = "Can you check my previous booking? Can you please delete the booking?"
agent_answer, traces_2 = invokeAgent(query, session_id)

print(agent_answer)
```
출력
```
Your reservation was found and has been successfully canceled.
```

```python
from ragas.integrations.amazon_bedrock import convert_to_ragas_messages

# Convert Amazon Bedrock traces to messages accepted by Ragas.
# The convert_to_ragas_messages function transforms Bedrock-specific trace data
# into a format that Ragas can process as conversation messages.
ragas_messages_trace_1 = convert_to_ragas_messages(traces_1)
ragas_messages_trace_2 = convert_to_ragas_messages(traces_2)

# Initialize MultiTurnSample objects.
# MultiTurnSample is a data type defined in Ragas that encapsulates conversation
# data for multi-turn evaluation. This conversion is necessary to perform evaluations.
sample_1 = MultiTurnSample(user_input=ragas_messages_trace_1)
sample_2 = MultiTurnSample(user_input=ragas_messages_trace_2)

result = evaluate(
    # Create an evaluation dataset from the multi-turn samples
    dataset=EvaluationDataset(samples=[sample_1, sample_2]),
    metrics=[request_completeness, brand_tone],
)

result.to_pandas()
```
출력
```
Evaluating: 100%|██████████| 4/4 [00:00<?, ?it/s]
```

<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>Request Completeness</th><th>Brand Voice Metric</th></tr></thead><tbody><tr><th>0</th><td>[{'content': '[{text=If you have children food...</td><td>1</td><td>1</td></tr><tr><th>1</th><td>[{'content': '[{text=If you have children food...</td><td>1</td><td>1</td></tr></tbody></table></div>


에이전트가 두 대화 모두에서 모든 사용자 요청을 빠짐없이 완전히 충족했고(완전성), 친근하고 다가가기 쉬우며 도움이 되고 명확하고 간결한 방식으로 소통했기 때문에(브랜드 목소리) 1점이 부여되었습니다.


```python
%%time
import uuid

session_id:str = str(uuid.uuid1())
query = "Do you serve Chicken Wings?"

agent_answer, traces_3 = invokeAgent(query, session_id)
print(agent_answer)
```
출력
```
Yes, we serve Chicken Wings. Here are the details:
- **Buffalo Chicken Wings**: Classic buffalo wings served with celery sticks and blue cheese dressing. Allergens: Dairy (in blue cheese dressing), Gluten (in the coating), possible Soy (in the sauce).
```

```python
%%time
session_id:str = str(uuid.uuid1())
query = "For desserts, do you have chocolate truffle cake?"
agent_answer, traces_4 = invokeAgent(query, session_id)
print(agent_answer)
```
출력
```
I'm sorry, but we do not have chocolate truffle cake on our dessert menu. However, we have several delicious alternatives you might enjoy:
    
1. **Classic New York Cheesecake** - Creamy cheesecake with a graham cracker crust, topped with a choice of fruit compote or chocolate ganache.
2. **Apple Pie à la Mode** - Warm apple pie with a flaky crust, served with a scoop of vanilla ice cream and a drizzle of caramel sauce.
3. **Chocolate Lava Cake** - Rich and gooey chocolate cake with a molten center, dusted with powdered sugar and served with a scoop of raspberry sorbet.
4. **Pecan Pie Bars** - Buttery shortbread crust topped with a gooey pecan filling, cut into bars for easy serving.
5. **Banana Pudding Parfait** - Layers of vanilla pudding, sliced bananas, and vanilla wafers, topped with whipped cream and a sprinkle of crushed nuts.

May I recommend the **Chocolate Lava Cake** for a decadent treat?
```

```python
%%time
from datetime import datetime
today = datetime.today().strftime('%b-%d-%Y')

session_id:str = str(uuid.uuid1())
query = "Do you have indian food?"
session_state = {
    "promptSessionAttributes": {
        "name": "John",
        "today": today
    }
}

agent_answer, traces_5 = invokeAgent(query, session_id, session_state=session_state)
print(agent_answer)
```
출력
```
I could not find Indian food on our menu. However, we offer a variety of other cuisines including American, Italian, and vegetarian options. Would you like to know more about these options? 
```

```python
from ragas.integrations.amazon_bedrock import convert_to_ragas_messages

ragas_messages_trace_3 = convert_to_ragas_messages(traces_3)
ragas_messages_trace_4 = convert_to_ragas_messages(traces_4)
ragas_messages_trace_5 = convert_to_ragas_messages(traces_5)

sample_3 = MultiTurnSample(user_input=ragas_messages_trace_3)
sample_4 = MultiTurnSample(user_input=ragas_messages_trace_4)
sample_5 = MultiTurnSample(user_input=ragas_messages_trace_5)

result = evaluate(
    dataset=EvaluationDataset(samples=[sample_3, sample_4, sample_5]),
    metrics=[recommendations],
)

result.to_pandas()
```

```
Evaluating: 100%|██████████| 3/3 [00:00<?, ?it/s]
```


<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>Recommendations</th></tr></thead><tbody><tr><th>0</th><td>[{'content': '[{text=Do you serve Chicken Wing...</td><td>0</td></tr><tr><th>1</th><td>[{'content': '[{text=For desserts, do you have...</td><td>1</td></tr><tr><th>2</th><td>[{'content': '[{text=Do you have indian food?}...</td><td>1</td></tr></tbody></table></div>


추천 지표의 경우, 치킨 윙 문의는 해당 항목이 메뉴에 있었으므로 0점을 받았습니다. 초콜릿 트러플 케이크와 인도 음식 문의는 모두 요청한 항목이 메뉴에 없었고 대체 추천이 제공되었으므로 1점을 받았습니다.

에이전트가 지식 기반에서 검색한 정보를 얼마나 잘 활용하는지 평가하기 위해 Ragas가 제공하는 RAG 평가 지표를 사용합니다. 이 지표들에 대한 자세한 내용은 [여기]()에서 알아볼 수 있습니다.

이 튜토리얼에서는 다음 RAG 지표를 사용합니다.

- [ContextRelevance](../../concepts/metrics/available_metrics/nvidia_metrics.md#context-relevance): 이중 LLM 판정으로 관련성을 평가해, 검색된 컨텍스트가 사용자의 쿼리를 얼마나 잘 다루는지 측정합니다.
- [Faithfulness](../../concepts/metrics/available_metrics/faithfulness.md): 응답의 모든 주장이 제공된 검색된 컨텍스트로 뒷받침될 수 있는지 판단해 응답의 사실적 일관성을 평가합니다.
- [ResponseGroundedness](../../concepts/metrics/available_metrics/nvidia_metrics.md#response-groundedness): 응답의 각 주장이 제공된 컨텍스트에 직접 뒷받침되거나 “근거하는” 정도를 판단합니다.


```python
from ragas.metrics import ContextRelevance, Faithfulness, ResponseGroundedness

metrics = [
    ContextRelevance(llm=evaluator_llm),
    Faithfulness(llm=evaluator_llm),
    ResponseGroundedness(llm=evaluator_llm),
]
```


```python
from ragas.integrations.amazon_bedrock import extract_kb_trace

kb_trace_3 = extract_kb_trace(traces_3)
kb_trace_4 = extract_kb_trace(traces_4)

trace_3_single_turn_sample = SingleTurnSample(
    user_input=kb_trace_3[0].get("user_input"),
    retrieved_contexts=kb_trace_3[0].get("retrieved_contexts"),
    response=kb_trace_3[0].get("response"),
    reference="Yes, we do serve chicken wings prepared in Buffalo style, chicken wing that’s typically deep-fried and then tossed in a tangy, spicy Buffalo sauce.",
)

trace_4_single_turn_sample = SingleTurnSample(
    user_input=kb_trace_4[0].get("user_input"),
    retrieved_contexts=kb_trace_4[0].get("retrieved_contexts"),
    response=kb_trace_4[0].get("response"),
    reference="The desserts on the adult menu are:\n1. Classic New York Cheesecake\n2. Apple Pie à la Mode\n3. Chocolate Lava Cake\n4. Pecan Pie Bars\n5. Banana Pudding Parfait",
)

single_turn_samples = [trace_3_single_turn_sample, trace_4_single_turn_sample]

dataset = EvaluationDataset(samples=single_turn_samples)
```


```python
kb_results = evaluate(dataset=dataset, metrics=metrics)
kb_results.to_pandas()
```

```
Evaluating: 100%|██████████| 6/6 [00:00<?, ?it/s]
```

<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th><th>reference</th><th>nv_context_relevance</th><th>faithfulness</th><th>nv_response_groundedness</th></tr></thead><tbody><tr><th>0</th><td>Chicken Wings</td><td>[The Regrettable Experience -- Dinner Menu Ent...</td><td>Yes, we serve Chicken Wings. Here are the deta...</td><td>Yes, we do serve chicken wings prepared in Buf...</td><td>1.0</td><td>1.00</td><td>1.0</td></tr><tr><th>1</th><td>chocolate truffle cake</td><td>[Allergens: Gluten (in the breading).     3. B...</td><td>I'm sorry, but we do not have chocolate truffl...</td><td>The desserts on the adult menu are:\n1. Classi...</td><td>0.0</td><td>0.75</td><td>0.5</td></tr></tbody></table></div>


에이전트가 목표를 달성할 수 있는지 평가하기 위해 다음 지표를 사용할 수 있습니다.

- [AgentGoalAccuracyWithReference](../../concepts/metrics/available_metrics/agents.md#agent-goal-accuracy): 최종 결과를 주석이 달린 이상적인 결과와 비교해 AI가 사용자의 목표를 달성했는지 판단하고 이진 결과를 냅니다.
- [AgentGoalAccuracyWithoutReference](../../concepts/metrics/available_metrics/agents.md#agent-goal-accuracy): 오직 대화 상호 작용만을 바탕으로 AI가 사용자의 목표를 충족했는지 추론하며, 명시적인 참조 없이 이진 성공 지표를 제공합니다.


```python
from ragas.metrics import (
    AgentGoalAccuracyWithoutReference,
    AgentGoalAccuracyWithReference,
)

goal_accuracy_with_reference = AgentGoalAccuracyWithReference(llm=evaluator_llm)
goal_accuracy_without_reference = AgentGoalAccuracyWithoutReference(llm=evaluator_llm)
```


```python
%%time
import uuid

session_id:str = str(uuid.uuid1())
query = "What entrees do you have for children?"

agent_answer, traces_6 = invokeAgent(query, session_id)
print(agent_answer)
```
출력
```
Here are the entrees available for children:
1. CHICKEN NUGGETS - Crispy chicken nuggets served with a side of ketchup or ranch dressing. Allergens: Gluten (in the coating), possible Soy. Suitable for Vegetarians: No
2. MACARONI AND CHEESE - Classic macaroni pasta smothered in creamy cheese sauce. Allergens: Dairy, Gluten. Suitable for Vegetarians: Yes
3. MINI CHEESE QUESADILLAS - Small flour tortillas filled with melted cheese, served with a mild salsa. Allergens: Dairy, Gluten. Suitable for Vegetarians: Yes
4. PEANUT BUTTER AND BANANA SANDWICH - Peanut butter and banana slices on whole wheat bread. Allergens: Nuts (peanut), Gluten. Suitable for Vegetarians: Yes (if using vegetarian peanut butter)
5. VEGGIE PITA POCKETS - Mini whole wheat pita pockets filled with hummus, cucumber, and cherry tomatoes. Allergens: Gluten, possible Soy. Suitable for Vegetarians: Yes
``` 

```python
from ragas.integrations.amazon_bedrock import convert_to_ragas_messages

ragas_messages_trace_6 = convert_to_ragas_messages(traces_6)

sample_6 = MultiTurnSample(
    user_input=ragas_messages_trace_6,
    reference="Response contains entrees food items for the children.",
)

result = evaluate(
    dataset=EvaluationDataset(samples=[sample_6]),
    metrics=[goal_accuracy_with_reference],
)

result.to_pandas()
```

```
Evaluating: 100%|██████████| 1/1 [00:00<?, ?it/s]
```


<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>reference</th><th>agent_goal_accuracy</th></tr></thead><tbody><tr><th>0</th><td>[{'content': '[{text=What entrees do you have ...</td><td>The final outcome provides child-friendly entr...</td><td>1.0</td></tr></tbody></table></div>


```python
sample_6 = MultiTurnSample(user_input=ragas_messages_trace_6)

result = evaluate(
    dataset=EvaluationDataset(samples=[sample_6]),
    metrics=[goal_accuracy_without_reference],
)

result.to_pandas()
```

```
Evaluating: 100%|██████████| 1/1 [00:00<?, ?it/s]
```

<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>agent_goal_accuracy</th></tr></thead><tbody><tr><th>0</th><td>[{'content': '[{text=What entrees do you have ...</td><td>1.0</td></tr></tbody></table></div>


두 시나리오 모두에서 에이전트는 사용 가능한 모든 선택지를 포괄적으로 제공해, 구체적으로는 모든 어린이용 주요리를 나열해 1점을 받았습니다.

## 정리하기
불필요한 비용을 피하기 위해 만든 관련 리소스를 모두 삭제하겠습니다.

```python
clean_up_resources(
    table_name,
    lambda_function,
    lambda_function_name,
    agent_action_group_response,
    agent_functions,
    agent_id,
    kb_id,
    alias_id,
)
```

```python
# Delete the agent roles and policies
delete_agent_roles_and_policies(agent_name)
```

```python
# delete KB
knowledge_base.delete_kb(delete_s3_bucket=True, delete_iam_roles_and_policies=True)
```
