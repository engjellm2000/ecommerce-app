
eksctl create cluster --name=app \
     --region=eu-central-1 \
     --vpc-private-subnets=subnet-047776a68182b0f15,subnet-05e879a14b174b2f1 \
     --without-nodegroup


eksctl utils associate-iam-oidc-provider \
  --region=eu-central-1 \
  --cluster=app \
  --approve



eksctl create nodegroup --cluster=app \
    --region=eu-central-1 \
    --name=app-node \
    --subnet-ids=subnet-047776a68182b0f15,subnet-05e879a14b174b2f1 \
    --node-type=t3.medium \
    --nodes=4 \
    --nodes-min=4 \
    --nodes-max=6 \
    --node-volume-size=20 \
    --ssh-access \
    --ssh-public-key=app-kube \
    --managed \
    --asg-access \
    --external-dns-access \
    --full-ecr-access \
    --appmesh-access \
    --alb-ingress-access \
    --node-private-networking


eksctl delete cluster app --region=eu-central-1


# Other resources to delete
# - natgateway
# - elasticip
# - mysql instance
# - postgres instance
