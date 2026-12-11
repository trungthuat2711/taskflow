import { Exclude } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BoardList } from '../../lists/entities/list.entity';

@Entity('cards')
export class Card {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'double precision', default: 0 })
  position: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Exclude()
  @Column({ type: 'varchar', length: 255, nullable: true })
  imagePublicId: string | null;

  @Column({ name: 'list_id', type: 'int' })
  listId: number;

  @ManyToOne(() => BoardList, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'list_id' })
  list: BoardList;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
