// ─── AWS Services Catalog ───────────────────────────────────────────────────
export const AWS_SERVICES = {
  Compute: [
    { id: "ec2",         name: "EC2",          icon: "⬡",  color: "#FF9900", bg: "#FF990015", desc: "Virtual Servers",      category: "Compute"   },
    { id: "lambda",      name: "Lambda",        icon: "λ",  color: "#FF9900", bg: "#FF990015", desc: "Serverless Functions", category: "Compute"   },
    { id: "ecs",         name: "ECS",           icon: "◈",  color: "#FF9900", bg: "#FF990015", desc: "Container Service",   category: "Compute"   },
    { id: "eks",         name: "EKS",           icon: "⎔",  color: "#FF9900", bg: "#FF990015", desc: "Kubernetes Service",  category: "Compute"   },
    { id: "autoscaling", name: "Auto Scaling",  icon: "⟳",  color: "#FF9900", bg: "#FF990015", desc: "Scale Groups",        category: "Compute"   },
  ],
  Storage: [
    { id: "s3",  name: "S3",   icon: "▲", color: "#3F8624", bg: "#3F862415", desc: "Object Storage", category: "Storage" },
    { id: "ebs", name: "EBS",  icon: "▪", color: "#3F8624", bg: "#3F862415", desc: "Block Storage",  category: "Storage" },
    { id: "efs", name: "EFS",  icon: "≡", color: "#3F8624", bg: "#3F862415", desc: "File System",    category: "Storage" },
  ],
  Database: [
    { id: "rds",         name: "RDS",         icon: "⊙", color: "#3B48CC", bg: "#3B48CC15", desc: "Relational DB",   category: "Database" },
    { id: "dynamodb",    name: "DynamoDB",    icon: "◎", color: "#3B48CC", bg: "#3B48CC15", desc: "NoSQL Database",  category: "Database" },
    { id: "aurora",      name: "Aurora",      icon: "✦", color: "#3B48CC", bg: "#3B48CC15", desc: "Cloud-Native DB", category: "Database" },
    { id: "elasticache", name: "ElastiCache", icon: "⚡", color: "#3B48CC", bg: "#3B48CC15", desc: "In-Memory Cache", category: "Database" },
  ],
  Networking: [
    { id: "vpc",        name: "VPC",         icon: "⬡", color: "#8C4FFF", bg: "#8C4FFF15", desc: "Virtual Network",  category: "Networking" },
    { id: "alb",        name: "ALB",         icon: "⇄", color: "#8C4FFF", bg: "#8C4FFF15", desc: "App Load Balancer",category: "Networking" },
    { id: "nlb",        name: "NLB",         icon: "⇆", color: "#8C4FFF", bg: "#8C4FFF15", desc: "Network LB",       category: "Networking" },
    { id: "apigateway", name: "API Gateway", icon: "⊞", color: "#8C4FFF", bg: "#8C4FFF15", desc: "API Management",   category: "Networking" },
    { id: "cloudfront", name: "CloudFront",  icon: "☁", color: "#8C4FFF", bg: "#8C4FFF15", desc: "CDN Service",      category: "Networking" },
    { id: "route53",    name: "Route 53",    icon: "⊛", color: "#8C4FFF", bg: "#8C4FFF15", desc: "DNS Service",      category: "Networking" },
    { id: "igw",        name: "Internet GW", icon: "⟺", color: "#8C4FFF", bg: "#8C4FFF15", desc: "Internet Gateway", category: "Networking" },
    { id: "natgw",      name: "NAT Gateway", icon: "⟻", color: "#8C4FFF", bg: "#8C4FFF15", desc: "NAT Gateway",      category: "Networking" },
  ],
  Security: [
    { id: "iam",     name: "IAM",            icon: "⚿", color: "#DD344C", bg: "#DD344C15", desc: "Identity Access",  category: "Security" },
    { id: "waf",     name: "WAF",            icon: "⛨", color: "#DD344C", bg: "#DD344C15", desc: "Web Firewall",     category: "Security" },
    { id: "sg",      name: "Security Group", icon: "⊕", color: "#DD344C", bg: "#DD344C15", desc: "Virtual Firewall", category: "Security" },
    { id: "cognito", name: "Cognito",        icon: "◉", color: "#DD344C", bg: "#DD344C15", desc: "User Auth",        category: "Security" },
  ],
  Messaging: [
    { id: "sns",         name: "SNS",         icon: "◈", color: "#E7157B", bg: "#E7157B15", desc: "Pub/Sub Notify", category: "Messaging" },
    { id: "sqs",         name: "SQS",         icon: "≋", color: "#E7157B", bg: "#E7157B15", desc: "Message Queue",  category: "Messaging" },
    { id: "eventbridge", name: "EventBridge", icon: "⚡", color: "#E7157B", bg: "#E7157B15", desc: "Event Bus",      category: "Messaging" },
  ],
  Monitoring: [
    { id: "cloudwatch", name: "CloudWatch", icon: "◎", color: "#00A1C9", bg: "#00A1C915", desc: "Monitoring & Logs",    category: "Monitoring" },
    { id: "xray",       name: "X-Ray",      icon: "✕", color: "#00A1C9", bg: "#00A1C915", desc: "Distributed Tracing", category: "Monitoring" },
  ],
};

// Flat lookup map
export const SERVICE_MAP = Object.values(AWS_SERVICES).flat().reduce((acc, s) => {
  acc[s.id] = s;
  return acc;
}, {});

export function getService(id) {
  return SERVICE_MAP[id] ?? null;
}

// ─── Connection Validation ───────────────────────────────────────────────────
const VALID = new Set([
  "ec2->rds","ec2->dynamodb","ec2->s3","ec2->elasticache","ec2->aurora","ec2->sqs","ec2->sns",
  "lambda->dynamodb","lambda->s3","lambda->rds","lambda->sns","lambda->sqs","lambda->elasticache","lambda->aurora","lambda->xray",
  "cloudfront->s3","cloudfront->alb","cloudfront->ec2","cloudfront->apigateway",
  "apigateway->lambda","apigateway->ec2","apigateway->xray",
  "alb->ec2","alb->ecs","alb->eks","alb->lambda",
  "nlb->ec2","nlb->ecs",
  "ecs->rds","ecs->dynamodb","ecs->s3","ecs->elasticache",
  "eks->rds","eks->dynamodb","eks->s3","eks->elasticache",
  "s3->sns","s3->sqs","s3->lambda",
  "sns->sqs","sns->lambda",
  "sqs->lambda",
  "route53->cloudfront","route53->alb","route53->nlb","route53->apigateway",
  "igw->vpc","vpc->igw","vpc->natgw","natgw->igw",
  "waf->cloudfront","waf->alb","waf->apigateway",
  "cognito->apigateway","cognito->alb",
  "cloudwatch->ec2","cloudwatch->lambda","cloudwatch->rds",
  "xray->lambda","xray->apigateway","xray->ec2",
  "autoscaling->ec2","autoscaling->ecs",
  "eventbridge->lambda","eventbridge->sqs","eventbridge->sns",
]);

const INVALID = new Set([
  "s3->ebs","ebs->lambda","rds->cloudfront","ebs->s3","dynamodb->s3","s3->rds","cloudfront->rds",
  "ebs->rds","s3->aurora","rds->s3","aurora->cloudfront","dynamodb->cloudfront",
]);

const EXPLANATIONS = {
  "ec2->rds":          "EC2 instances connect to RDS via private subnet — standard 3-tier pattern",
  "lambda->dynamodb":  "Lambda + DynamoDB is a serverless-native pairing — event-driven & scalable",
  "cloudfront->s3":    "CloudFront distributes S3 static assets globally via edge locations",
  "apigateway->lambda":"API Gateway invokes Lambda — core serverless API pattern",
  "alb->ec2":          "ALB distributes HTTP traffic across EC2 targets in a target group",
  "s3->ebs":           "S3 (object store) cannot directly connect to EBS (block storage) — incompatible types",
  "rds->cloudfront":   "RDS is a private DB — it cannot serve as a CloudFront origin",
  "ebs->lambda":       "EBS volumes are attached to EC2 only; Lambda uses ephemeral /tmp storage",
};

export function validateConnection(srcId, tgtId) {
  const fwd = `${srcId}->${tgtId}`;
  const rev = `${tgtId}->${srcId}`;
  if (VALID.has(fwd) || VALID.has(rev))    return "valid";
  if (INVALID.has(fwd) || INVALID.has(rev)) return "invalid";
  return "unknown";
}

export function getExplanation(srcId, tgtId, validity) {
  const key = EXPLANATIONS[`${srcId}->${tgtId}`] || EXPLANATIONS[`${tgtId}->${srcId}`];
  if (key) return key;
  const src = getService(srcId);
  const tgt = getService(tgtId);
  if (validity === "valid")   return `${src?.name} → ${tgt?.name} follows AWS best-practice patterns`;
  if (validity === "invalid") return `${src?.name} → ${tgt?.name} violates AWS architecture constraints`;
  return `${src?.name} → ${tgt?.name} — connection not in best-practice catalog`;
}
